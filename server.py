#!/usr/bin/env python3
"""Servidor local de la app de etiquetas. Sirve los archivos de la app y
guarda el catálogo de productos en un único archivo compartido
(data/productos.json) para que todos los equipos de la red vean el mismo
catálogo. Funciona igual en Mac y en Windows (solo requiere Python 3)."""

import json
import re
import socket
import sys
import threading
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

PUERTO = 8080
BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
DATA_FILE = DATA_DIR / "productos.json"
CONFIG_FILE = DATA_DIR / "config.json"
CONFIG_DEFECTO = {"sufijo": "-CERDO"}

_lock = threading.Lock()


def productos_semilla():
    """Catálogo inicial, leído de js/productos_data.js (solo se usa la primera vez)."""
    try:
        texto = (BASE_DIR / "js" / "productos_data.js").read_text(encoding="utf-8")
        match = re.search(r"=\s*(\[.*\])\s*;", texto, re.S)
        if match:
            return json.loads(match.group(1))
    except Exception:
        pass
    return []


def asegurar_archivo_datos():
    DATA_DIR.mkdir(exist_ok=True)
    if not DATA_FILE.exists():
        DATA_FILE.write_text(
            json.dumps(productos_semilla(), ensure_ascii=False, indent=2),
            encoding="utf-8",
        )


def leer_productos():
    with _lock:
        try:
            return json.loads(DATA_FILE.read_text(encoding="utf-8"))
        except Exception:
            return []


def guardar_productos(lista):
    with _lock:
        tmp = DATA_FILE.with_suffix(".tmp")
        tmp.write_text(json.dumps(lista, ensure_ascii=False, indent=2), encoding="utf-8")
        tmp.replace(DATA_FILE)


def leer_config():
    with _lock:
        try:
            data = json.loads(CONFIG_FILE.read_text(encoding="utf-8"))
            if isinstance(data, dict):
                return {**CONFIG_DEFECTO, **data}
        except Exception:
            pass
        return dict(CONFIG_DEFECTO)


def guardar_config(cfg):
    with _lock:
        tmp = CONFIG_FILE.with_suffix(".tmp")
        tmp.write_text(json.dumps(cfg, ensure_ascii=False, indent=2), encoding="utf-8")
        tmp.replace(CONFIG_FILE)


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(BASE_DIR), **kwargs)

    def log_message(self, formato, *args):
        sys.stderr.write("%s - %s\n" % (self.address_string(), formato % args))

    def _enviar_json(self, data, status=200):
        cuerpo = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(cuerpo)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(cuerpo)

    def do_GET(self):
        ruta = urlsplit(self.path).path
        if ruta == "/api/productos":
            self._enviar_json(leer_productos())
            return
        if ruta == "/api/config":
            self._enviar_json(leer_config())
            return
        super().do_GET()

    def do_POST(self):
        ruta = urlsplit(self.path).path
        if ruta == "/api/productos":
            largo = int(self.headers.get("Content-Length", 0) or 0)
            crudo = self.rfile.read(largo) if largo else b"[]"
            try:
                lista = json.loads(crudo.decode("utf-8"))
                if not isinstance(lista, list):
                    raise ValueError("se esperaba una lista de productos")
            except Exception as e:
                self._enviar_json({"error": str(e)}, status=400)
                return
            guardar_productos(lista)
            self._enviar_json(lista)
            return
        if ruta == "/api/config":
            largo = int(self.headers.get("Content-Length", 0) or 0)
            crudo = self.rfile.read(largo) if largo else b"{}"
            try:
                cfg = json.loads(crudo.decode("utf-8"))
                if not isinstance(cfg, dict) or not isinstance(cfg.get("sufijo", ""), str):
                    raise ValueError("configuración inválida")
            except Exception as e:
                self._enviar_json({"error": str(e)}, status=400)
                return
            cfg = {"sufijo": cfg.get("sufijo", "")}
            guardar_config(cfg)
            self._enviar_json(cfg)
            return
        self.send_error(404, "Ruta no encontrada")


def ips_locales():
    ips = set()
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ips.add(s.getsockname()[0])
        s.close()
    except Exception:
        pass
    try:
        for info in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET):
            ip = info[4][0]
            if not ip.startswith("127."):
                ips.add(ip)
    except Exception:
        pass
    return sorted(ips)


def main():
    asegurar_archivo_datos()
    servidor = ThreadingHTTPServer(("0.0.0.0", PUERTO), Handler)

    print("")
    print("============================================")
    print(" Etiquetas - El Castillo del Cerdo")
    print("============================================")
    print("")
    print("Direcciones para que otros equipos de la MISMA red (mismo Wi-Fi) entren:")
    print("")
    for ip in ips_locales():
        print(f"  http://{ip}:{PUERTO}")
    print("")
    print(f"En este mismo computador puedes usar: http://localhost:{PUERTO}")
    print("")
    print("El catálogo de productos se guarda en este computador y es el mismo")
    print(f"para todos los que entren (archivo: {DATA_FILE}).")
    print("")
    print("Deja esta ventana abierta mientras la app esté en uso.")
    print("Para detener el servidor: cierra esta ventana o presiona Ctrl+C.")
    print("")

    # Abre el navegador automáticamente (Mac y Windows) una vez que el servidor ya escucha.
    threading.Timer(1.0, lambda: webbrowser.open(f"http://localhost:{PUERTO}")).start()

    try:
        servidor.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
