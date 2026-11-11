#!/bin/bash
cd "$(dirname "$0")"

if command -v python3 >/dev/null 2>&1; then
  python3 server.py
else
  echo "No se encontró Python 3 instalado en este Mac."
  echo "Instálalo desde https://www.python.org/downloads/ y vuelve a abrir este archivo."
  read -p "Presiona Enter para salir..."
fi
