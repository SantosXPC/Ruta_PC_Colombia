#!/usr/bin/env python3
"""Audita los archivos PDF (Guías 0) y sus JSON generados en salida_json/guias_0."""
import json
import re
import sys
from collections import Counter
from pathlib import Path

try:
    from pypdf import PdfReader
except ImportError as exc:
    sys.exit("ERROR: falta la librería 'pypdf'. Instálala con: pip install pypdf")

BASE = Path("/home/s4nt0s/PycharmProjects/Ruta_PC_Colombia/salida_json")
CARPETA_PDFS = Path("/home/s4nt0s/PycharmProjects/Ruta_PC_Colombia/guias_mintic_oficial")
CARPETA_GUIAS_0 = BASE / "guias_0"

CAMPOS_REVISAR = [
    "guia_id",
    "archivo_pdf",
    "isbn",
    "licencia",
    "grado",
    "grado_numerico",
    "guia",
    "guia_numerico",
    "tipo_guia",
    "perfil",
    "titulo",
    "configuracion_curso",
    "guias_vinculadas",
    "apoyos_aula",
    "evaluacion_y_anexos",
    "ejes_tematicos_grado",
]

CODIGOS_EJE = {
    "APAD": "Algoritmos, patrones, abstracción y descomposición",
    "LPD": "Lógica, programación y depuración",
    "PD": "Prácticas de datos",
    "CF": "Computación física",
    "MS": "Modelación y simulación",
    "IA": "Inteligencia artificial",
    "SMD": "Seguridad en el mundo digital",
    "EAPMD": "Equidad en el acceso y la participación en el mundo digital",
    "ECDI": "Ética y confiabilidad de los datos y la información",
}

MUESTRA = ["T.0", "5.0", "11.0"]


def esta_vacio(valor):
    if valor is None:
        return True
    if isinstance(valor, str):
        return valor.strip() == ""
    if isinstance(valor, (list, dict)):
        return len(valor) == 0
    return False


def cargar_json(ruta: Path):
    with ruta.open(encoding="utf-8-sig") as f:
        return json.load(f)


def reportar(titulo: str, problemas: list[str]):
    print(f"\n{titulo}: {len(problemas) or 'OK'}")
    for p in problemas[:15]:
        print(f"  - {p}")
    if len(problemas) > 15:
        print(f"  ... y {len(problemas) - 15} más")


def extraer_texto_seguro_pdf(ruta_pdf: Path, max_paginas: int = 8) -> tuple[str, list[str]]:
    """Extrae texto de las primeras páginas sin abortar si algún stream excede tokens."""
    reader = PdfReader(str(ruta_pdf))
    advertencias: list[str] = []
    partes: list[str] = []
    limite = min(len(reader.pages), max_paginas)
    for idx in range(limite):
        try:
            partes.append(reader.pages[idx].extract_text() or "")
        except Exception as exc:
            advertencias.append(f"{ruta_pdf.name} (pág. {idx + 1}): {exc}")
    return "\n".join(partes), advertencias


def es_guia_0_pdf(texto: str) -> bool:
    cabecera = texto[:4500].lower()
    patrones = [
        r"gu[íi]a\s*0\b",
        r"gu[íi]a\s+introductoria\s+a\s+la\s+colecci[óo]n",
        r"conocida\s+como\s+[“\"']?gu[íi]a\s+cero[”\"']?",
    ]
    return any(re.search(p, cabecera) for p in patrones)


def detectar_grado_pdf(texto: str) -> tuple[str, int, str]:
    cabecera = texto[:4500]
    if re.search(r"transici[óo]n", cabecera, re.IGNORECASE):
        return "Transición", 0, "T.0"
    m = re.search(r"grado\s*(\d{1,2})\s*[°º]?", cabecera, re.IGNORECASE)
    if m:
        num = int(m.group(1))
        return f"Grado {num}°", num, f"{num}.0"
    return "Desconocido", -1, "?.0"


def extraer_isbn_pdf(texto: str) -> str:
    m = re.search(r"ISBN\s*:?\s*(97[89][-\s\d]{10,17})", texto[:12000], re.IGNORECASE)
    if not m:
        return ""
    return re.sub(r"[^\d-]", "", m.group(1)).strip("-")


def main():
    if not CARPETA_PDFS.is_dir() or not CARPETA_GUIAS_0.is_dir():
        sys.exit(f"ERROR: revisa las rutas:\n  {CARPETA_PDFS}\n  {CARPETA_GUIAS_0}")

    pdfs = sorted(CARPETA_PDFS.glob("*.pdf"))
    jsons = sorted(CARPETA_GUIAS_0.glob("*.json"))

    # 1. Auditar PDFs para identificar cuáles son Guías 0
    pdfs_guia_0: dict[str, dict] = {}
    problemas_pdf: list[str] = []

    for ruta_pdf in pdfs:
        try:
            texto, advs = extraer_texto_seguro_pdf(ruta_pdf)
            problemas_pdf.extend(advs)
        except Exception as exc:
            problemas_pdf.append(f"Error abriendo {ruta_pdf.name}: {exc}")
            continue

        if es_guia_0_pdf(texto):
            grado, grado_num, guia_id = detectar_grado_pdf(texto)
            pdfs_guia_0[ruta_pdf.name] = {
                "pdf": ruta_pdf.name,
                "json_esperado": f"{ruta_pdf.stem}.json",
                "guia_id": guia_id,
                "grado": grado,
                "grado_numerico": grado_num,
                "isbn": extraer_isbn_pdf(texto),
            }

    # 2. Cargar JSONs en guias_0/
    registros: list[tuple[str, dict]] = []
    errores_json: list[str] = []
    for ruta_json in jsons:
        try:
            data = cargar_json(ruta_json)
            if not isinstance(data, dict):
                errores_json.append(f"JSON no es un objeto: {ruta_json.name}")
                continue
            registros.append((ruta_json.name, data))
        except (json.JSONDecodeError, UnicodeDecodeError) as exc:
            errores_json.append(f"JSON inválido: {ruta_json.name} ({exc})")

    total = len(registros)
    por_id = {g.get("guia_id"): g for _, g in registros}
    archivos_json = {nombre for nombre, _ in registros}
    esperados_json = {info["json_esperado"] for info in pdfs_guia_0.values()}

    print(f"PDFs revisados en carpeta : {len(pdfs)}")
    print(f"Guías 0 detectadas en PDF : {len(pdfs_guia_0)}")
    print(f"JSONs encontrados en guias_0: {len(archivos_json)}")

    reportar("Lectura / streams de PDFs", problemas_pdf)
    reportar("Errores de sintaxis/lectura JSON", errores_json)

    # 3. Integridad PDF Guía 0 <-> JSON en guias_0/
    integridad: list[str] = []
    integridad += [f"Falta JSON para PDF Guía 0: {n}" for n in sorted(esperados_json - archivos_json)]
    integridad += [f"Sobra JSON (no corresponde a PDF Guía 0 detectado): {n}" for n in sorted(archivos_json - esperados_json)]

    info_por_json = {info["json_esperado"]: info for info in pdfs_guia_0.values()}
    for nombre, g in registros:
        info_pdf = info_por_json.get(nombre)
        if not info_pdf:
            continue
        if g.get("archivo_pdf") != info_pdf["pdf"]:
            integridad.append(f"{nombre}: archivo_pdf={g.get('archivo_pdf')!r}, PDF={info_pdf['pdf']!r}")
        if g.get("guia_id") != info_pdf["guia_id"]:
            integridad.append(f"{nombre}: guia_id={g.get('guia_id')!r}, PDF={info_pdf['guia_id']!r}")
        if info_pdf["isbn"] and g.get("isbn") and g.get("isbn") != info_pdf["isbn"]:
            integridad.append(f"{nombre}: isbn={g.get('isbn')!r}, PDF={info_pdf['isbn']!r}")

    reportar("Integridad PDF Guía 0 vs JSON", integridad)

    # 4. Duplicados en JSONs de Guía 0
    guias = [g for _, g in registros]
    for campo in ("guia_id", "archivo_pdf", "isbn"):
        repetidos = [
            f"{valor}: {', '.join(g.get('guia_id', '?') for g in guias if g.get(campo) == valor)}"
            for valor, n in Counter(g.get(campo) for g in guias if not esta_vacio(g.get(campo))).items()
            if n > 1
        ]
        reportar(f"Valores repetidos en '{campo}'", repetidos)

    # 5. Cobertura de campos en Guías 0
    print(f"\n--- Cobertura de campos en las {total} Guías 0 ---")
    for campo in CAMPOS_REVISAR:
        llenos = sum(not esta_vacio(g.get(campo)) for g in guias)
        print(f"  {campo:38s}: {llenos:2d}/{total} con datos")

    # 6. Coherencia interna específica de Guía 0
    coherencia: list[str] = []
    for nombre, g in registros:
        gid = str(g.get("guia_id", ""))
        if "." not in gid:
            coherencia.append(f"{nombre}: guia_id inválido {gid!r}")
            continue
        pref, num = gid.split(".", 1)
        grado_num = 0 if pref == "T" else int(pref) if pref.isdigit() else -1
        grado_esp = "Transición" if pref == "T" else f"Grado {pref}°" if pref.isdigit() else "Desconocido"

        esperado = {
            "grado": grado_esp,
            "grado_numerico": grado_num,
            "guia": "Guía 0",
            "guia_numerico": 0,
            "tipo_guia": "introductoria",
            "perfil": "Docente",
        }
        for campo, valor in esperado.items():
            if g.get(campo) != valor:
                coherencia.append(f"{gid} ({nombre}): {campo}={g.get(campo)!r}, esperado {valor!r}")

        ejes_presentes = g.get("ejes_tematicos_grado", [])
        desconocidos = [c for c in ejes_presentes if c not in CODIGOS_EJE]
        if desconocidos:
            coherencia.append(f"{gid} ({nombre}): códigos de eje desconocidos {desconocidos}")

        for vinc in g.get("guias_vinculadas", []):
            vid = str(vinc.get("guia_id", ""))
            if not vid.startswith(f"{pref}."):
                coherencia.append(f"{gid} ({nombre}): guía vinculada {vid!r} no coincide con prefijo {pref!r}")

    reportar("Coherencia interna de Guías 0", coherencia)

    # 7. Muestra rápida
    print("\n--- Muestra rápida de Guías 0 ---")
    for gid in MUESTRA:
        g = por_id.get(gid)
        if not g:
            continue
        print(f"\n[{gid} | {g.get('perfil')} | {g.get('tipo_guia')}] {g.get('titulo')}")
        print(f"  archivo_pdf      : {g.get('archivo_pdf')}")
        print(f"  ISBN             : {g.get('isbn')}")
        print(f"  ejes_tematicos   : {g.get('ejes_tematicos_grado')}")
        print(f"  guias_vinculadas : {len(g.get('guias_vinculadas', []))}")


if __name__ == "__main__":
    main()
