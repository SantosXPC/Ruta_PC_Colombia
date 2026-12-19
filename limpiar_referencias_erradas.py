#!/usr/bin/env python3
"""
limpiar_referencias_erradas.py

Elimina de forma segura objetos dentro de listas (por ejemplo `guias_vinculadas`,
`continuidad_guias.anteriores`, `continuidad_guias.siguientes`, `conexiones`, etc.)
cuyo `guia_id` (o `codigo_progresion`) pertenezca a una lista de códigos errados
o inexistentes.

Uso:
  1) Ver qué se eliminaría sin modificar archivos:
       python3 limpiar_referencias_erradas.py --base salida_json_corregido

  2) Eliminar los códigos errados y guardar en una carpeta de salida:
       python3 limpiar_referencias_erradas.py --base salida_json_corregido --salida salida_json_limpio --aplicar

  3) O pasar códigos por línea de comandos:
       python3 limpiar_referencias_erradas.py --base salida_json_corregido --codigos T.9 1.9 2.9 3.9 9.8 9.9 --aplicar
"""

from pathlib import Path
import argparse
import json
import sys
from typing import Any, Dict, List, Set


CODIGOS_POR_DEFECTO = ["T.9", "1.9", "2.9", "3.9", "9.8", "9.9"]


def limpiar_estructura(
    obj: Any,
    codigos_errados: Set[str],
    archivo: str,
    ruta: str,
    eliminados: List[Dict[str, str]],
) -> Any:
    if isinstance(obj, list):
        nueva_lista = []
        for idx, elem in enumerate(obj):
            elem_ruta = f"{ruta}[{idx}]"
            if isinstance(elem, dict):
                gid = str(elem.get("guia_id") or elem.get("codigo_progresion") or "").strip()
                if gid in codigos_errados:
                    eliminados.append({
                        "archivo": archivo,
                        "ruta": elem_ruta,
                        "guia_id": gid,
                        "contenido": json.dumps(elem, ensure_ascii=False),
                    })
                    continue
            nueva_lista.append(limpiar_estructura(elem, codigos_errados, archivo, elem_ruta, eliminados))
        return nueva_lista

    if isinstance(obj, dict):
        nuevo_dict = {}
        for k, v in obj.items():
            nuevo_dict[k] = limpiar_estructura(v, codigos_errados, archivo, f"{ruta}.{k}", eliminados)
        return nuevo_dict

    return obj


def main():
    parser = argparse.ArgumentParser(
        description="Elimina referencias erradas de guías (por guia_id) dentro de listas de los JSON."
    )
    parser.add_argument(
        "--base",
        default="salida_json_corregido",
        help="Carpeta base de JSON a limpiar (por defecto: salida_json_corregido)",
    )
    parser.add_argument(
        "--salida",
        default="salida_json_limpio",
        help="Carpeta de salida cuando se usa --aplicar (por defecto: salida_json_limpio)",
    )
    parser.add_argument(
        "--codigos",
        nargs="+",
        default=CODIGOS_POR_DEFECTO,
        help="Lista de guia_id errados a eliminar",
    )
    parser.add_argument(
        "--aplicar",
        action="store_true",
        help="Escribe los JSON limpios en --salida",
    )
    args = parser.parse_args()

    base_dir = Path(args.base).resolve()
    if not base_dir.exists():
        print(f"[ERROR] No existe la carpeta base: {base_dir}", file=sys.stderr)
        sys.exit(1)

    codigos_errados = {str(c).strip() for c in args.codigos if str(c).strip()}
    archivos_json = sorted(p for p in base_dir.rglob("*.json") if p.name != "index.json")

    eliminados: List[Dict[str, str]] = []
    datos_limpios: List[tuple[Path, Any]] = []

    for archivo in archivos_json:
        try:
            data = json.loads(archivo.read_text(encoding="utf-8"))
        except Exception as e:
            print(f"[AVISO] No se pudo leer {archivo}: {e}")
            continue
        rel = str(archivo.relative_to(base_dir))
        limpio = limpiar_estructura(data, codigos_errados, rel, "$", eliminados)
        datos_limpios.append((archivo, limpio))

    for item in eliminados:
        print(f"[{item['archivo']}] {item['ruta']} -> eliminado guia_id={item['guia_id']!r}")

    print(f"Total de referencias erradas detectadas: {len(eliminados)}")

    if args.aplicar:
        out_dir = Path(args.salida).resolve()
        out_dir.mkdir(parents=True, exist_ok=True)
        for archivo, limpio in datos_limpios:
            destino = out_dir / archivo.relative_to(base_dir)
            destino.parent.mkdir(parents=True, exist_ok=True)
            destino.write_text(json.dumps(limpio, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"[OK] JSON limpios guardados en: {out_dir}")
    else:
        print("[SIMULACION] No se escribió nada. Usa --aplicar para guardar los archivos limpios.")


if __name__ == "__main__":
    main()
