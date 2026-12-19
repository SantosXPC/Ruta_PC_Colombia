#!/usr/bin/env python3
"""
Genera un listado con el formato:
    Numero de la guia --- nombre archivo PDF de la guia

Lee automáticamente los JSON de guías de aula y/o guías introductorias
disponibles en salida_json/ (o la ruta que pases como argumento).
"""

from pathlib import Path
import json
import sys


def clave_orden(codigo: str):
    partes = str(codigo or "").split(".")
    grado = 0 if partes[0] == "T" else int(partes[0]) if partes[0].isdigit() else 99
    num = int(partes[1]) if len(partes) > 1 and partes[1].isdigit() else 99
    return (grado, num, str(codigo or ""))


def recolectar_entradas(base_dir: Path):
    registros = []
    vistos = set()

    def agregar(guia_id, archivo_pdf):
        gid = str(guia_id or "").strip()
        pdf = str(archivo_pdf or "").strip()
        if not gid and not pdf:
            return
        clave = (gid, pdf)
        if clave not in vistos:
            vistos.add(clave)
            registros.append((gid or "(sin número)", pdf or "(sin PDF)"))

    # 1. Guías de aula (progresion_pensamiento_computacional_colombia-v4.json u otros JSON en data/)
    for ruta in sorted((base_dir / "salida_json" / "data").glob("*.json")):
        try:
            data = json.loads(ruta.read_text(encoding="utf-8"))
        except Exception:
            continue
        guias = data if isinstance(data, list) else data.get("guias", [])
        for g in guias:
            if isinstance(g, dict):
                agregar(
                    g.get("guia_id") or g.get("codigo_progresion"),
                    g.get("archivo_pdf") or g.get("pdf") or g.get("archivo"),
                )

    # 2. Guías introductorias (en salida_json/guias_0/)
    for ruta in sorted((base_dir / "salida_json" / "guias_0").glob("*.json")):
        if ruta.name == "index.json":
            continue
        try:
            data = json.loads(ruta.read_text(encoding="utf-8"))
        except Exception:
            continue
        items = data["guias_introductorias"] if isinstance(data, dict) and isinstance(data.get("guias_introductorias"), list) else [data]
        for item in items:
            if isinstance(item, dict) and (item.get("guia_id") or item.get("archivo_pdf")):
                agregar(item.get("guia_id"), item.get("archivo_pdf"))

    registros.sort(key=lambda par: clave_orden(par[0]))
    return registros


def main():
    base_dir = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else Path(__file__).resolve().parent
    registros = recolectar_entradas(base_dir)

    for guia_id, archivo_pdf in registros:
        print(f"{guia_id} --- {archivo_pdf}")


if __name__ == "__main__":
    main()
