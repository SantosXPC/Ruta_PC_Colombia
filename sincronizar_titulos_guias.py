#!/usr/bin/env python3
"""
sincronizar_titulos_guias.py

1. Construye un diccionario canónico {guia_id: titulo_completo} tomando ÚNICAMENTE
   las guías principales reales (en `guias` de salida_json/data/*.json y guías
   introductorias en salida_json/guias_0/*.json), más overrides opcionales en --mapa.
   Así NO se inventan ni registran como guías reales códigos que solo aparezcan
   por error o referencia cruzada dentro de `continuidad_guias` u otros subobjetos.
2. Propaga recursivamente el título canónico a los objetos que tengan `guia_id`
   (o `codigo_progresion`) junto con `titulo`, `titulo_guia`, `titulo_guia_0` o
   `tema_progresion` — incluyendo `continuidad_guias.anteriores`,
   `continuidad_guias.siguientes`, `conexiones`, etc.
3. Reporta también cualquier `guia_id` anidado (por ejemplo en `continuidad_guias`)
   que NO exista entre las guías principales registradas, para que puedas detectarlo.
"""

from pathlib import Path
import argparse
import json
import sys
from typing import Any, Dict, List, Set, Tuple


CAMPOS_TITULO = ("titulo", "titulo_guia", "titulo_guia_0", "tema_progresion")


def clave_orden(codigo: str) -> Tuple[int, int, str]:
    partes = str(codigo or "").strip().split(".")
    grado = 0 if partes[0] == "T" else int(partes[0]) if partes[0].isdigit() else 99
    num = int(partes[1]) if len(partes) > 1 and partes[1].isdigit() else 99
    return (grado, num, str(codigo or ""))


def es_titulo_sospechoso(titulo: str) -> bool:
    t = str(titulo or "").strip()
    if not t:
        return True
    palabras = t.split()
    return len(palabras) <= 2 or len(t) <= 14


def elegir_mejor_titulo(actual: str, candidato: str) -> str:
    a = str(actual or "").strip()
    c = str(candidato or "").strip()
    if not a:
        return c
    if not c:
        return a
    if len(c) > len(a):
        return c
    return a


def extraer_titulo_de_dict(obj: Dict[str, Any]) -> str:
    mejor = ""
    for campo in CAMPOS_TITULO:
        val = obj.get(campo)
        if isinstance(val, str) and val.strip():
            mejor = elegir_mejor_titulo(mejor, val.strip())
    return mejor


def recolectar_guias_principales(data: Any, principales: Dict[str, str]):
    """Solo registra guías de primer nivel (no referencias anidadas en continuidad/conexiones)."""
    if isinstance(data, dict):
        if isinstance(data.get("guias"), list):
            for g in data["guias"]:
                if isinstance(g, dict):
                    gid = str(g.get("guia_id") or g.get("codigo_progresion") or "").strip()
                    if gid:
                        tit = extraer_titulo_de_dict(g)
                        principales[gid] = elegir_mejor_titulo(principales.get(gid, ""), tit)
        if isinstance(data.get("guias_introductorias"), list):
            for gi in data["guias_introductorias"]:
                if isinstance(gi, dict):
                    gid = str(gi.get("guia_id") or gi.get("codigo_progresion") or "").strip()
                    if gid:
                        tit = extraer_titulo_de_dict(gi)
                        principales[gid] = elegir_mejor_titulo(principales.get(gid, ""), tit)
        # Caso de archivo individual de guía introductoria (ej. en guias_0/)
        if data.get("tipo_guia") == "introductoria" or "configuracion_curso" in data:
            gid = str(data.get("guia_id") or data.get("codigo_progresion") or "").strip()
            if gid:
                tit = extraer_titulo_de_dict(data)
                principales[gid] = elegir_mejor_titulo(principales.get(gid, ""), tit)
    elif isinstance(data, list):
        for g in data:
            if isinstance(g, dict):
                gid = str(g.get("guia_id") or g.get("codigo_progresion") or "").strip()
                if gid:
                    tit = extraer_titulo_de_dict(g)
                    principales[gid] = elegir_mejor_titulo(principales.get(gid, ""), tit)


def detectar_referencias_huerfanas(
    obj: Any,
    ids_validos: Set[str],
    archivo: str,
    ruta: str,
    huerfanas: List[Dict[str, str]],
):
    if isinstance(obj, list):
        for idx, item in enumerate(obj):
            detectar_referencias_huerfanas(item, ids_validos, archivo, f"{ruta}[{idx}]", huerfanas)
    elif isinstance(obj, dict):
        gid = str(obj.get("guia_id") or obj.get("codigo_progresion") or "").strip()
        if gid and gid not in ids_validos:
            huerfanas.append({
                "archivo": archivo,
                "ruta": ruta,
                "guia_id": gid,
                "titulo": str(obj.get("titulo") or obj.get("titulo_guia") or "").strip(),
            })
        for k, v in obj.items():
            detectar_referencias_huerfanas(v, ids_validos, archivo, f"{ruta}.{k}", huerfanas)


def propagar_titulos(
    obj: Any,
    mapa_canonico: Dict[str, str],
    cambios: List[Dict[str, str]],
    archivo: str,
    ruta: str = "$",
):
    if isinstance(obj, list):
        for idx, item in enumerate(obj):
            propagar_titulos(item, mapa_canonico, cambios, archivo, f"{ruta}[{idx}]")
    elif isinstance(obj, dict):
        gid = str(obj.get("guia_id") or obj.get("codigo_progresion") or "").strip()
        if gid and gid in mapa_canonico:
            titulo_canonico = mapa_canonico[gid]
            for campo in CAMPOS_TITULO:
                if campo in obj and isinstance(obj[campo], str):
                    antes = obj[campo].strip()
                    if antes != titulo_canonico:
                        obj[campo] = titulo_canonico
                        cambios.append({
                            "archivo": archivo,
                            "ruta": f"{ruta}.{campo}",
                            "guia_id": gid,
                            "antes": antes,
                            "despues": titulo_canonico,
                        })
        for k, v in obj.items():
            propagar_titulos(v, mapa_canonico, cambios, archivo, f"{ruta}.{k}")


def cargar_json(ruta: Path) -> Any:
    return json.loads(ruta.read_text(encoding="utf-8"))


def guardar_json(ruta: Path, data: Any):
    ruta.parent.mkdir(parents=True, exist_ok=True)
    contenido = json.dumps(data, ensure_ascii=False, indent=2) + "\n"
    ruta.write_text(contenido, encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(
        description="Audita y propaga títulos completos de guías en todos los campos JSON."
    )
    parser.add_argument(
        "--base",
        default="salida_json",
        help="Carpeta raíz con los JSON (por defecto: salida_json)",
    )
    parser.add_argument(
        "--mapa",
        default=None,
        help="Archivo JSON opcional con overrides manuales {guia_id: titulo_completo}",
    )
    parser.add_argument(
        "--salida",
        default=None,
        help="Carpeta de salida para no sobrescribir los JSON originales",
    )
    parser.add_argument(
        "--aplicar",
        action="store_true",
        help="Aplica los cambios y guarda los JSON actualizados",
    )
    parser.add_argument(
        "--auditar",
        action="store_true",
        help="Solo audita y genera reporte + plantilla de títulos (comportamiento por defecto)",
    )
    args = parser.parse_args()

    base_dir = Path(args.base).resolve()
    if not base_dir.exists():
        print(f"[ERROR] No existe la carpeta: {base_dir}", file=sys.stderr)
        sys.exit(1)

    archivos_json = sorted(
        p for p in base_dir.rglob("*.json")
        if p.name != "index.json" and "reportes" not in p.parts
    )
    if not archivos_json:
        print(f"[ERROR] No se encontraron archivos .json en {base_dir}", file=sys.stderr)
        sys.exit(1)

    mapa_canonico: Dict[str, str] = {}
    cache_datos: Dict[Path, Any] = {}
    for archivo in archivos_json:
        try:
            data = cargar_json(archivo)
        except Exception as e:
            print(f"[AVISO] No se pudo leer {archivo}: {e}")
            continue
        cache_datos[archivo] = data
        recolectar_guias_principales(data, mapa_canonico)

    if args.mapa:
        ruta_mapa = Path(args.mapa).resolve()
        if not ruta_mapa.exists():
            print(f"[ERROR] No existe el archivo de mapa: {ruta_mapa}", file=sys.stderr)
            sys.exit(1)
        overrides = cargar_json(ruta_mapa)
        if not isinstance(overrides, dict):
            print("[ERROR] El archivo --mapa debe ser un objeto JSON {guia_id: titulo}", file=sys.stderr)
            sys.exit(1)
        for gid, titulo in overrides.items():
            if isinstance(titulo, str) and titulo.strip():
                mapa_canonico[str(gid).strip()] = titulo.strip()
        print(f"[INFO] Overrides manuales cargados: {len(overrides)} entradas desde {ruta_mapa.name}")

    mapa_ordenado = {
        gid: mapa_canonico[gid]
        for gid in sorted(mapa_canonico.keys(), key=clave_orden)
    }
    ids_validos = set(mapa_ordenado.keys())

    sospechosos = [
        (gid, titulo) for gid, titulo in mapa_ordenado.items()
        if es_titulo_sospechoso(titulo)
    ]

    huerfanas: List[Dict[str, str]] = []
    cambios: List[Dict[str, str]] = []
    for archivo, data in cache_datos.items():
        rel = str(archivo.relative_to(base_dir))
        detectar_referencias_huerfanas(data, ids_validos, rel, "$", huerfanas)
        propagar_titulos(data, mapa_ordenado, cambios, rel)

    carpeta_reportes = Path("reporte_titulos")
    carpeta_reportes.mkdir(parents=True, exist_ok=True)
    guardar_json(carpeta_reportes / "titulos_canonicos_sugeridos.json", mapa_ordenado)

    lineas_reporte = [
        f"Archivos JSON analizados: {len(cache_datos)}",
        f"Total de guías principales en mapa canónico: {len(mapa_ordenado)}",
        f"Títulos sospechosos (cortos / revisar): {len(sospechosos)}",
        f"Referencias con guia_id no existente en guías principales: {len(huerfanas)}",
        f"Referencias a actualizar en todos los JSON: {len(cambios)}",
        "",
        "=== TITULOS SOSPECHOSOS (REVISAR) ===",
    ]
    for gid, tit in sospechosos:
        lineas_reporte.append(f"  {gid} -> {tit!r}")

    lineas_reporte.append("")
    lineas_reporte.append("=== REFERENCIAS CON GUIA_ID NO EXISTENTE EN GUIAS PRINCIPALES ===")
    for h in huerfanas:
        lineas_reporte.append(
            f"  [{h['archivo']}] {h['ruta']} -> guia_id={h['guia_id']!r}, titulo={h['titulo']!r}"
        )

    lineas_reporte.append("")
    lineas_reporte.append("=== CAMBIOS DE PROPAGACION ===")
    for c in cambios:
        lineas_reporte.append(
            f"[{c['archivo']}] {c['ruta']} ({c['guia_id']}): {c['antes']!r}  -->  {c['despues']!r}"
        )

    ruta_txt = carpeta_reportes / "auditoria_titulos.txt"
    cuerpo_txt = "\n".join(lineas_reporte) + "\n"
    ruta_txt.write_text(cuerpo_txt, encoding="utf-8")

    if args.aplicar:
        destino_base = Path(args.salida).resolve() if args.salida else base_dir
        for archivo, data in cache_datos.items():
            rel = archivo.relative_to(base_dir)
            guardar_json(destino_base / rel, data)
        print(f"[OK] Cambios aplicados en: {destino_base}")
    else:
        print("[MODO AUDITORIA] No se modificó ningún JSON. Usa --aplicar para guardar los cambios.")

    print(f"[OK] Títulos canónicos exportados en: {carpeta_reportes / 'titulos_canonicos_sugeridos.json'}")
    print(f"[OK] Reporte detallado en: {ruta_txt}")
    print(f"     Guías principales: {len(mapa_ordenado)} | Sospechosos: {len(sospechosos)} | Huérfanas: {len(huerfanas)} | Cambios: {len(cambios)}")


if __name__ == "__main__":
    main()
