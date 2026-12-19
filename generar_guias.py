#!/usr/bin/env python3
"""Genera un archivo JSON por cada guía a partir del JSON mayor (V4)."""
import json
import sys
from pathlib import Path

BASE = Path("/home/s4nt0s/PycharmProjects/Ruta_PC_Colombia/salida_json")
DATA = BASE / "data"
OUTPUT = BASE / "guias"
SOURCE_NAME = "progresion_pensamiento_computacional_colombia-v4.json"


def find_source() -> Path:
    """Acepta que 'data' sea la carpeta que contiene la V4 o el archivo mismo."""
    for path in (DATA / SOURCE_NAME, DATA, BASE / "data.json"):
        if path.is_file():
            return path
    sys.exit(f"ERROR: no encontré el archivo fuente en {DATA}")


def main() -> None:
    source = find_source()
    with source.open(encoding="utf-8-sig") as f:
        guides = json.load(f)["guias"]

    # Validar todo antes de escribir
    names = []
    for guide in guides:
        pdf = guide.get("archivo_pdf")
        if not pdf:
            sys.exit(f"ERROR: la guía {guide.get('guia_id')} no tiene 'archivo_pdf'")
        names.append(Path(pdf).stem + ".json")

    duplicated = sorted({n for n in names if names.count(n) > 1})
    if duplicated:
        sys.exit(f"ERROR: nombres repetidos: {', '.join(duplicated)}")

    OUTPUT.mkdir(parents=True, exist_ok=True)
    for name, guide in zip(names, guides):
        with (OUTPUT / name).open("w", encoding="utf-8") as f:
            json.dump(guide, f, ensure_ascii=False, indent=2)
            f.write("\n")

    print(f"Fuente : {source}")
    print(f"Destino: {OUTPUT}")
    print(f"Archivos generados: {len(names)}")


if __name__ == "__main__":
    main()
