#!/usr/bin/env python3
"""
poblar_guias_vinculadas.py

Puebla automáticamente el campo `guias_vinculadas` de cada Guía 0 (guía introductoria)
con las guías reales correspondientes a su grado (`grado` o `grado_numerico`),
tomadas desde el JSON de progresión (por defecto `salida_json/data/progresion_pensamiento_computacional_colombia-v4.json`).

Evita duplicados y excluye la propia Guía 0 (por ejemplo, `grado_numerico == 0` o `guia_id` terminado en `.0`).
Construye cada entrada con la estructura esperada por la app/esquema:
  {
    "guia_id": "...",
    "titulo_guia_0": "...",
    "titulo": "...",
    "grado": "...",
    "sesiones": ...,
    "resumen": "...",
    "ajustes_inclusion": [],
    "clave_respuesta_anexo_e": []
  }

Uso:
  1) Simular sin escribir archivos:
       python3 poblar_guias_vinculadas.py

  2) Aplicar en una carpeta de salida nueva (recomendado):
       python3 poblar_guias_vinculadas.py --base salida_json_limpio --salida salida_json_poblado --aplicar

  3) Aplicar directamente sobre una carpeta existente:
       python3 poblar_guias_vinculadas.py --base salida_json --aplicar
"""

from pathlib import Path
import argparse
import json
import sys
from typing import Any, Dict, List, Tuple


def clave_orden(codigo: str) -> Tuple[int, int, str]:
    partes = str(codigo or "").strip().split(".")
    grado = 0 if partes[0] == "T" else int(partes[0]) if partes[0].isdigit() else 99
    num = int(partes[1]) if len(partes) > 1 and partes[1].isdigit() else 99
    return (grado, num, str(codigo or ""))


def localizar_json_progresion(base_dir: Path, prog_arg: str | None) -> Path | None:
    if prog_arg:
        p = Path(prog_arg).resolve()
        return p if p.exists() else None

    candidatos = [
        base_dir / "data" / "progresion_pensamiento_computacional_colombia-v4.json",
        Path("salida_json/data/progresion_pensamiento_computacional_colombia-v4.json").resolve(),
        Path("salida_json_limpio/data/progresion_pensamiento_computacional_colombia-v4.json").resolve(),
        Path("salida_json_corregido/data/progresion_pensamiento_computacional_colombia-v4.json").resolve(),
    ]
    for c in candidatos:
        if c.exists():
            return c

    for p in sorted(base_dir.rglob("*.json")):
        if "guias_0" not in p.parts and p.name != "index.json":
            return p
    return None


def extraer_guias_por_grado(ruta_prog: Path) -> Dict[str, List[Dict[str, Any]]]:
    raw = json.loads(ruta_prog.read_text(encoding="utf-8"))
    guias = raw if isinstance(raw, list) else raw.get("guias", [])
    por_grado: Dict[str, List[Dict[str, Any]]] = {}

    for g in guias:
        if not isinstance(g, dict):
            continue
        gid = str(g.get("guia_id") or g.get("codigo_progresion") or "").strip()
        grado = str(g.get("grado") or "").strip()
        if not gid or not grado:
            continue
        # Excluir guías introductorias (.0) si estuvieran mezcladas
        if gid.endswith(".0") or g.get("tipo_guia") == "introductoria":
            continue

        titulo = str(g.get("titulo") or g.get("tema_progresion") or g.get("guia") or gid).strip()
        sesiones_raw = g.get("sesiones")
        num_sesiones = len(sesiones_raw) if isinstance(sesiones_raw, list) else (sesiones_raw if isinstance(sesiones_raw, int) else None)
        resumen = str(g.get("resumen_de_la_guia") or g.get("resumen") or "").strip()

        por_grado.setdefault(grado, []).append({
            "guia_id": gid,
            "titulo_guia_0": titulo,
            "titulo": titulo,
            "grado": grado,
            "sesiones": num_sesiones,
            "resumen": resumen,
            "ajustes_inclusion": [],
            "clave_respuesta_anexo_e": [],
        })

    for grado in por_grado:
        por_grado[grado].sort(key=lambda x: clave_orden(x["guia_id"]))

    return por_grado


def poblar_archivo_intro(ruta: Path, por_grado: Dict[str, List[Dict[str, Any]]], mantener_existentes: bool) -> Tuple[bool, str, int]:
    data = json.loads(ruta.read_text(encoding="utf-8"))
    if not isinstance(data, dict):
        return False, "", 0

    es_intro = data.get("tipo_guia") == "introductoria" or "guias_vinculadas" in data or "configuracion_curso" in data
    if not es_intro:
        return False, "", 0

    grado = str(data.get("grado") or "").strip()
    gid_intro = str(data.get("guia_id") or grado).strip()
    candidatas = por_grado.get(grado, [])

    nuevas: List[Dict[str, Any]] = []
    vistos = set()

    if mantener_existentes and isinstance(data.get("guias_vinculadas"), list):
        for item in data["guias_vinculadas"]:
            if isinstance(item, dict):
                k = str(item.get("guia_id") or "").strip()
                if k and k not in vistos:
                    vistos.add(k)
                    nuevas.append(item)

    for cand in candidatas:
        k = cand["guia_id"]
        if k not in vistos:
            vistos.add(k)
            nuevas.append(dict(cand))

    data["guias_vinculadas"] = nuevas
    return True, f"{gid_intro} ({grado})", len(nuevas)


def main():
    parser = argparse.ArgumentParser(
        description="Puebla guias_vinculadas en las Guías 0 con las guías reales de cada grado."
    )
    parser.add_argument(
        "--base",
        default="salida_json_limpio",
        help="Carpeta base que contiene guias_0/ y data/ (por defecto: salida_json_limpio)",
    )
    parser.add_argument(
        "--progresion",
        default=None,
        help="Ruta explícita al JSON de progresión (opcional)",
    )
    parser.add_argument(
        "--salida",
        default="salida_json_poblado",
        help="Carpeta de salida al usar --aplicar (por defecto: salida_json_poblado)",
    )
    parser.add_argument(
        "--mantener-existentes",
        action="store_true",
        help="Conserva entradas previas válidas en guias_vinculadas antes de agregar las del grado",
    )
    parser.add_argument(
        "--aplicar",
        action="store_true",
        help="Guarda los archivos actualizados en --salida",
    )
    args = parser.parse_args()

    base_dir = Path(args.base).resolve()
    if not base_dir.exists():
        print(f"[ERROR] No existe la carpeta base: {base_dir}", file=sys.stderr)
        sys.exit(1)

    ruta_prog = localizar_json_progresion(base_dir, args.progresion)
    if not ruta_prog or not ruta_prog.exists():
        print("[ERROR] No se encontró el JSON de progresión de guías.", file=sys.stderr)
        sys.exit(1)

    por_grado = extraer_guias_por_grado(ruta_prog)
    archivos_json = sorted(p for p in base_dir.rglob("*.json") if p.name != "index.json")

    actualizados = []
    for archivo in archivos_json:
        ok, desc, cant = poblar_archivo_intro(archivo, por_grado, args.mantener_existentes)
        if ok:
            actualizados.append((archivo, desc, cant))
            print(f"[{archivo.relative_to(base_dir)}] {desc} -> {cant} guías vinculadas")

    print(f"Total de Guías 0 procesadas: {len(actualizados)} (fuente: {ruta_prog.name})")

    if args.aplicar:
        out_dir = Path(args.salida).resolve()
        out_dir.mkdir(parents=True, exist_ok=True)

        # Copiar todos los JSON preservando estructura y escribiendo los modificados
        mod_map = {str(a.resolve()): poblar_archivo_intro(a, por_grado, args.mantener_existentes) for a, _, _ in actualizados}
        for archivo in archivos_json:
            rel = archivo.relative_to(base_dir)
            destino = out_dir / rel
            destino.parent.mkdir(parents=True, exist_ok=True)
            if str(archivo.resolve()) in mod_map:
                data = json.loads(archivo.read_text(encoding="utf-8"))
                grado = str(data.get("grado") or "").strip()
                candidatas = por_grado.get(grado, [])
                nuevas: List[Dict[str, Any]] = []
                vistos = set()
                if args.mantener_existentes and isinstance(data.get("guias_vinculadas"), list):
                    for item in data["guias_vinculadas"]:
                        if isinstance(item, dict):
                            k = str(item.get("guia_id") or "").strip()
                            if k and k not in vistos:
                                vistos.add(k)
                                nuevas.append(item)
                for cand in candidatas:
                    if cand["guia_id"] not in vistos:
                        vistos.add(cand["guia_id"])
                        nuevas.append(dict(cand))
                data["guias_vinculadas"] = nuevas
                destino.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            else:
                destino.write_text(archivo.read_text(encoding="utf-8"), encoding="utf-8")

        print(f"[OK] Carpeta actualizada guardada en: {out_dir}")
    else:
        print("[SIMULACION] No se escribió nada. Usa --aplicar para generar la carpeta actualizada.")


if __name__ == "__main__":
    main()
