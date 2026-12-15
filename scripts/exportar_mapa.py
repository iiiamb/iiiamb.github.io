"""Exporta a PNG el mapa de la cuenca del Río Reconquista tal como está en un commit.

Pasos:
1. Extrae el árbol del commit con `git archive` a un directorio temporal
   (solo archivos versionados; los cambios sin commitear no entran).
   Con --sin-zoom, agrega al index.html de esa copia un estilo que oculta los
   botones de zoom (el commit no cambia).
2. Lo sirve por HTTP en un puerto libre de localhost.
3. Abre el mapa con Chromium headless con un viewport fijo y lo captura.
4. Escribe en el PNG la resolución (chunk pHYs) para que se imprima a DPI.

El tamaño en píxeles es VIEWPORT × ESCALA. El viewport (px CSS) define qué
área se ve, porque el mapa se centra en la cuenca con zoom fijo; la escala
multiplica la densidad de píxeles sin cambiar el encuadre (texto y vectores
nítidos, teselas del mapa base ampliadas).

Lo que no depende del commit: las teselas de Argenmap (IGN) y Leaflet se
descargan en el momento. Leaflet está fijado en 1.9.4; las teselas pueden
cambiar si el IGN actualiza el mapa base. Chromium no espera a que lleguen
todas: si el IGN está lento, la captura sale sin mapa base o con huecos.
En ese caso, repetirla unos minutos después, no enseguida.

Uso, desde cualquier directorio:
    python3 scripts/exportar_mapa.py [--commit REF] [--salida ARCHIVO] [--sin-zoom]

Sin --commit captura HEAD. Con --commit, cualquier commit, rama o etiqueta;
por ejemplo, --commit mapa-base-2026-11-20 para el esquema viejo, sin unidades
de humedal. Del commit se toma solo el mapa: viewport, escala y dpi son los de
este script.

Chromium headless necesita su propio sandbox (user namespaces): dentro de un
sandbox como el de Claude Code falla con "No usable sandbox" y hay que correr
el script fuera de él.
"""
import argparse
import shutil
import struct
import subprocess
import sys
import tempfile
import threading
import zlib
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
RUTA_MAPA = "pue/mapas/cuenca_reconquista/"
DIR_CAPTURAS = RAIZ / "capturas"

# Proporción 16:10. El mapa se centra en un punto fijo (DESPLAZAMIENTO_CENTRO de
# map.js), así que el ancho solo define cuánto se separan los controles de la
# cuenca (distancias medidas en docs/specs/reconquista.md, "Captura en PNG").
# Con ESCALA 2, a 300 dpi: 2000 × 1250 px de la imagen = 169 × 106 mm.
VIEWPORT = (1000, 625)
ESCALA = 2
DPI = 300
# Tiempo virtual máximo para que carguen teselas y módulos (ms).
ESPERA_MS = 15000


def git(*args):
    return subprocess.run(
        ["git", "-C", str(RAIZ), *args],
        check=True, capture_output=True, text=True,
    ).stdout.strip()


def extraer_commit(ref, destino):
    """Vuelca el árbol de `ref` en `destino` con git archive | tar."""
    archivo = subprocess.run(
        ["git", "-C", str(RAIZ), "archive", "--format=tar", ref],
        check=True, capture_output=True,
    ).stdout
    subprocess.run(["tar", "-x", "-C", str(destino)], input=archivo, check=True)


# Se inserta en la copia extraída y no en el mapa: así funciona con cualquier
# commit, también con los anteriores a esta opción.
ESTILO_SIN_ZOOM = "<style>.leaflet-control-zoom { display: none; }</style>"


def ocultar_zoom(directorio):
    """Agrega ESTILO_SIN_ZOOM antes de </head> en el index.html del mapa."""
    index = Path(directorio) / RUTA_MAPA / "index.html"
    html = index.read_text(encoding="utf-8")
    if html.count("</head>") != 1:
        sys.exit(f"{RUTA_MAPA}index.html: se esperaba un solo </head> para insertar el estilo.")
    index.write_text(html.replace("</head>", f"{ESTILO_SIN_ZOOM}\n</head>"), encoding="utf-8")


class Silencioso(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def servir(directorio):
    """Arranca un servidor HTTP en un puerto libre; devuelve (servidor, puerto)."""
    handler = partial(Silencioso, directory=str(directorio))
    servidor = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=servidor.serve_forever, daemon=True).start()
    return servidor, servidor.server_address[1]


def capturar(url, salida, viewport, escala, espera_ms):
    navegador = shutil.which("chromium") or shutil.which("google-chrome")
    if navegador is None:
        sys.exit("No se encontró chromium ni google-chrome en el PATH.")
    with tempfile.TemporaryDirectory() as perfil:
        subprocess.run(
            [
                navegador,
                "--headless=new",
                "--disable-gpu",
                "--hide-scrollbars",
                f"--user-data-dir={perfil}",
                f"--window-size={viewport[0]},{viewport[1]}",
                f"--force-device-scale-factor={escala}",
                f"--virtual-time-budget={espera_ms}",
                f"--screenshot={salida}",
                url,
            ],
            check=True, capture_output=True,
        )


def fijar_dpi(ruta, dpi):
    """Reemplaza o inserta el chunk pHYs del PNG (píxeles por metro)."""
    datos = Path(ruta).read_bytes()
    firma, resto = datos[:8], datos[8:]
    chunks = []
    while resto:
        largo = struct.unpack(">I", resto[:4])[0]
        tipo = resto[4:8]
        chunks.append((tipo, resto[: 12 + largo]))
        resto = resto[12 + largo:]
    ppm = round(dpi / 0.0254)
    cuerpo = struct.pack(">IIB", ppm, ppm, 1)  # unidad 1 = metro
    phys = (
        struct.pack(">I", len(cuerpo)) + b"pHYs" + cuerpo
        + struct.pack(">I", zlib.crc32(b"pHYs" + cuerpo))
    )
    chunks = [c for c in chunks if c[0] != b"pHYs"]
    # pHYs va antes del primer IDAT; lo ponemos justo después de IHDR.
    chunks.insert(1, (b"pHYs", phys))
    Path(ruta).write_bytes(firma + b"".join(c for _, c in chunks))


def main():
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument(
        "--commit", default="HEAD",
        help="commit, rama o etiqueta (por defecto HEAD)",
    )
    p.add_argument("--salida", type=Path, help="PNG de salida (por defecto capturas/cuenca_reconquista_<sha>[_sin_zoom].png)")
    p.add_argument("--sin-zoom", action="store_true", help="ocultar los botones de zoom")
    args = p.parse_args()

    try:
        sha = git("rev-parse", "--short", f"{args.commit}^{{commit}}")
    except subprocess.CalledProcessError:
        sys.exit(f"{args.commit!r} no es un commit, rama ni etiqueta de este repositorio.")
    if args.commit == "HEAD" and git("status", "--porcelain", "--", RUTA_MAPA):
        print(f"Aviso: hay cambios sin commitear en {RUTA_MAPA}; no entran en la captura.")
    sufijo = "_sin_zoom" if args.sin_zoom else ""
    salida = (args.salida or DIR_CAPTURAS / f"cuenca_reconquista_{sha}{sufijo}.png").resolve()
    salida.parent.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory() as tmp:
        extraer_commit(sha, tmp)
        if args.sin_zoom:
            ocultar_zoom(tmp)
        servidor, puerto = servir(tmp)
        try:
            # ?captura: el mapa oculta las casillas de las referencias.
            capturar(f"http://127.0.0.1:{puerto}/{RUTA_MAPA}?captura", salida, VIEWPORT, ESCALA, ESPERA_MS)
        finally:
            servidor.shutdown()

    fijar_dpi(salida, DPI)
    ancho, alto = VIEWPORT[0] * ESCALA, VIEWPORT[1] * ESCALA
    print(
        f"{salida.relative_to(RAIZ) if salida.is_relative_to(RAIZ) else salida}: "
        f"commit {sha}, {ancho} × {alto} px, {DPI} dpi = "
        f"{ancho / DPI * 25.4:.0f} × {alto / DPI * 25.4:.0f} mm"
    )


if __name__ == "__main__":
    main()
