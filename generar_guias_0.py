#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Genera un archivo JSON por cada Guía 0 (Docente) a partir de los PDFs fuente
en la carpeta de guías oficiales, validando todo antes de escribir en:
/home/s4nt0s/PycharmProjects/Ruta_PC_Colombia/salida_json/guias_0

Dependencias:
    pip install pypdf
Uso:
    python generar_guias_0.py
    python generar_guias_0.py --pdfs-dir /ruta/a/pdfs --out-dir /ruta/a/salida
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
from typing import Any

try:
    from pypdf import PdfReader
except ImportError as exc:
    sys.exit("ERROR: falta la librería 'pypdf'. Instálala con: pip install pypdf")


BASE = Path("/home/s4nt0s/PycharmProjects/Ruta_PC_Colombia/salida_json")
DEFAULT_PDFS_DIR = Path(
    "/home/s4nt0s/PycharmProjects/Ruta_PC_Colombia/guias_mintic_oficial"
)
DEFAULT_OUT_DIR = BASE / "guias_0"
PAGINAS_DETECCION_INICIAL = 6
MAX_CARACTERES_POR_PAGINA = 250_000

EJES_CANONICOS: dict[str, str] = {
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


def limpiar_texto(texto: str) -> str:
    return re.sub(r"\s+", " ", texto).strip()


def extraer_texto_paginas(reader: PdfReader, inicio: int = 0, fin: int | None = None) -> str:
    total = len(reader.pages)
    if total == 0:
        raise ValueError("El PDF no contiene páginas.")

    limite = total if fin is None else min(fin, total)
    partes: list[str] = []

    for idx in range(inicio, limite):
        try:
            texto_pag = reader.pages[idx].extract_text() or ""
        except Exception as exc:
            msg = str(exc)
            if "maximum number of tokens per stream" in msg.lower():
                raise RuntimeError(
                    f"Página {idx + 1} supera el límite de tokens por stream (posible PDF escaneado o con vectores pesados)."
                ) from exc
            raise RuntimeError(f"Error en página {idx + 1}: {exc}") from exc

        if len(texto_pag) > MAX_CARACTERES_POR_PAGINA:
            texto_pag = texto_pag[:MAX_CARACTERES_POR_PAGINA]
        partes.append(texto_pag)

    return "\n".join(partes)


def es_guia_0(texto: str) -> bool:
    cabecera = texto[:5000].lower()
    patrones = [
        r"gu[íi]a\s*0\b",
        r"gu[íi]a\s+introductoria\s+a\s+la\s+colecci[óo]n",
        r"conocida\s+como\s+[“\"']?gu[íi]a\s+cero[”\"']?",
    ]
    return any(re.search(p, cabecera) for p in patrones)


def detectar_grado(texto: str) -> tuple[str, int, str, str]:
    """
    Devuelve (grado_etiqueta, grado_numerico, guia_id, prefijo_guias).
    """
    cabecera = texto[:5000]
    if re.search(r"transici[óo]n", cabecera, re.IGNORECASE):
        return "Transición", 0, "T.0", "T"

    m = re.search(r"grado\s*(\d{1,2})\s*[°º]?", cabecera, re.IGNORECASE)
    if m:
        num = int(m.group(1))
        return f"Grado {num}°", num, f"{num}.0", str(num)

    raise ValueError("No se pudo determinar el grado en la Guía 0.")


def extraer_isbn(texto: str) -> str:
    m = re.search(r"ISBN\s*:?\s*(97[89][-\s\d]{10,17})", texto[:12000], re.IGNORECASE)
    if not m:
        return ""
    return re.sub(r"[^\d-]", "", m.group(1)).strip("-")


def extraer_licencia(texto: str) -> str:
    if re.search(
        r"Atribuci[óo]n\s*-?\s*No\s*Comercial\s*4\.0|by-nc/4\.0",
        texto[:12000],
        re.IGNORECASE,
    ):
        return "CC BY-NC 4.0"
    return "CC BY-NC 4.0"


def extraer_configuracion_curso(texto: str) -> dict[str, Any]:
    clases = 30
    m_clases = re.search(
        r"alrededor\s+de\s+(\d+)\s+clases|(\d+)\s+sesiones\s+por\s+cada\s+grado",
        texto,
        re.IGNORECASE,
    )
    if m_clases:
        clases = int(m_clases.group(1) or m_clases.group(2))

    porcentajes = [int(p) for p in re.findall(r"\b(\d{1,2})\s*%", texto[:30000])]
    p_inicio, p_desarrollo, p_cierre = 40, 40, 20
    for i in range(len(porcentajes) - 2):
        if porcentajes[i] + porcentajes[i + 1] + porcentajes[i + 2] == 100:
            p_inicio, p_desarrollo, p_cierre = (
                porcentajes[i],
                porcentajes[i + 1],
                porcentajes[i + 2],
            )
            break

    modalidades: list[dict[str, Any]] = []
    patron_mod = re.compile(
        r"MODALIDAD\s*(\d)\s*(.*?)(?=MODALIDAD\s*\d|Al\s+preparar\s+los\s+materiales|Recomendaciones\s+pedag[óo]gicas|$)",
        re.IGNORECASE | re.DOTALL,
    )
    for m in patron_mod.finditer(texto):
        mod_id = int(m.group(1))
        desc = limpiar_texto(m.group(2))[:400]
        if desc:
            modalidades.append({"id": mod_id, "descripcion": desc})

    enfoque = "Instrucción explícita"
    if re.search(r"Usa-Modifica-Crea|\bUMC\b", texto, re.IGNORECASE):
        enfoque = "Instrucción explícita y secuencia Usa-Modifica-Crea (UMC)"

    return {
        "clases_estimadas_anio": clases,
        "duracion_sesion_horas": {"min": 1, "max": 2},
        "enfoque_pedagogico": enfoque,
        "estructura_sesion_estandar": [
            {
                "momento": "Inicio",
                "etiqueta": "Lo que sabemos, lo que debemos saber",
                "porcentaje_tiempo": p_inicio,
            },
            {
                "momento": "Desarrollo",
                "etiqueta": "Manos a la obra (desconectada / conectada / para ir más lejos)",
                "porcentaje_tiempo": p_desarrollo,
            },
            {
                "momento": "Cierre",
                "etiqueta": "Antes de irnos",
                "porcentaje_tiempo": p_cierre,
            },
        ],
        "modalidades_uso": modalidades,
    }


def extraer_guias_vinculadas(texto: str, prefijo: str) -> list[dict[str, Any]]:
    guias: list[dict[str, Any]] = []
    m_sec = re.search(
        r"Vista\s+general\s+de\s+la\s+colecci[óo]n\s+del\s+grado(.*?)(?=Estructura\s+de\s+las\s+sesiones|$)",
        texto,
        re.IGNORECASE | re.DOTALL,
    )
    if not m_sec:
        return guias

    bloque = m_sec.group(1)
    patron_item = re.compile(
        r"(?:^|\n)\s*([1-9])\s+([^\n]{4,120})\n(.*?)(?=(?:\n\s*[1-9]\s+[^\n]{4,120}\n)|Se\s+recomienda\s+seguir|$)",
        re.DOTALL,
    )
    vistos: set[str] = set()
    for m in patron_item.finditer(bloque):
        num = m.group(1)
        if num in vistos:
            continue
        vistos.add(num)
        titulo_guia = limpiar_texto(m.group(2))
        resumen = limpiar_texto(m.group(3))[:500]
        m_ses = re.search(r"(\d+)\s+sesiones", resumen, re.IGNORECASE)
        sesiones = int(m_ses.group(1)) if m_ses else None
        guias.append(
            {
                "guia_id": f"{prefijo}.{num}",
                "titulo_guia_0": titulo_guia,
                "sesiones": sesiones,
                "resumen": resumen,
                "ajustes_inclusion": [],
                "clave_respuesta_anexo_e": [],
            }
        )
    return guias


def extraer_anexos(texto: str) -> list[dict[str, str]]:
    anexos: list[dict[str, str]] = []
    patron = re.compile(r"(Anexo\s+[A-E])\s*[–—-]\s*([^\n:]{4,100})", re.IGNORECASE)
    vistos: set[str] = set()
    for m in patron.finditer(texto):
        codigo = limpiar_texto(m.group(1)).title()
        if codigo in vistos:
            continue
        vistos.add(codigo)
        nombre = limpiar_texto(m.group(2))
        nombre_low = nombre.lower()
        tipo = "general"
        if "evaluaci" in nombre_low:
            tipo = "rubrica_evaluacion"
        elif "aprendizajes propuestos" in nombre_low:
            tipo = "matriz_aprendizajes"
        elif "progresi" in nombre_low:
            tipo = "progresion_entre_grados"
        elif "tecnolog" in nombre_low:
            tipo = "herramientas_digitales"
        elif "claves" in nombre_low or "anclaje" in nombre_low:
            tipo = "claves_y_graficos_anclaje"
        anexos.append({"codigo": codigo, "nombre": nombre, "tipo": tipo})
    return anexos


def detectar_ejes_grado(texto: str) -> list[str]:
    ejes: list[str] = []
    for codigo, nombre in EJES_CANONICOS.items():
        if re.search(re.escape(nombre), texto, re.IGNORECASE):
            ejes.append(codigo)
    return ejes


def construir_registro_guia_0(pdf_path: Path, texto: str) -> dict[str, Any]:
    grado_etiqueta, grado_num, guia_id, prefijo = detectar_grado(texto)
    titulo = (
        "Guía introductoria a la colección de Transición"
        if grado_num == 0
        else f"Guía introductoria a la colección de grado {grado_num}°"
    )

    return {
        "guia_id": guia_id,
        "archivo_pdf": pdf_path.name,
        "isbn": extraer_isbn(texto),
        "licencia": extraer_licencia(texto),
        "grado": grado_etiqueta,
        "grado_numerico": grado_num,
        "guia": "Guía 0",
        "guia_numerico": 0,
        "tipo_guia": "introductoria",
        "perfil": "Docente",
        "titulo": titulo,
        "configuracion_curso": extraer_configuracion_curso(texto),
        "guias_vinculadas": extraer_guias_vinculadas(texto, prefijo),
        "apoyos_aula": {
            "roles_equipo_sugeridos": {
                "opcion_1": [
                    {
                        "rol": "Coordinador(a)",
                        "funcion": "Asegurar que cada integrante trabaje y termine en el tiempo asignado",
                    },
                    {
                        "rol": "Administrador(a) de recursos",
                        "funcion": "Encargarse del material utilizado",
                    },
                    {
                        "rol": "Secretario(a)",
                        "funcion": "Tomar notas (opcional en parejas)",
                    },
                ],
                "opcion_2_programacion_pares": [
                    {
                        "rol": "Navegante",
                        "funcion": "Indicar en voz alta el orden de instrucciones/bloques sin interactuar con el dispositivo",
                    },
                    {
                        "rol": "Piloto(a)",
                        "funcion": "Programar según la secuencia indicada y depurar en equipo",
                    },
                ],
            },
            "estrategia_diferenciacion": {
                "metodo": "RTI"
                if re.search(r"\bRTI\b|Respuesta\s+a\s+la\s+Intervenci[óo]n", texto, re.IGNORECASE)
                else "",
                "descripcion": "Lección base sintonizada con el 70%–90% del grupo seguida de acompañamiento cercano a subgrupos con dificultades.",
            },
            "cierre_brechas_genero": (
                [
                    "Contextualizar la computación en la vida cotidiana",
                    "Promover autoeficacia y andamiar el aprendizaje",
                    "Gestionar grupos y promover el aprendizaje entre pares",
                    "Participación equitativa (ej. palitos al azar) y cooperación sobre competencia",
                    "Equilibrar uso de recursos tecnológicos y romper estereotipos STEM",
                ]
                if re.search(r"brechas\s+de\s+g[ée]nero", texto, re.IGNORECASE)
                else []
            ),
            "adaptaciones_inclusion_generales": [],
        },
        "anexo_b_aprendizajes_esperados": [],
        "evaluacion_y_anexos": {
            "anexos_disponibles": extraer_anexos(texto),
        },
        "ejes_tematicos_grado": detectar_ejes_grado(texto),
    }


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Genera un JSON por cada Guía 0 (Docente) en salida_json/guias_0."
    )
    parser.add_argument(
        "--pdfs-dir",
        type=Path,
        default=DEFAULT_PDFS_DIR,
        help=f"Carpeta con los PDFs oficiales (por defecto: {DEFAULT_PDFS_DIR}).",
    )
    parser.add_argument(
        "--out-dir",
        type=Path,
        default=DEFAULT_OUT_DIR,
        help=f"Carpeta de salida para los JSON de Guía 0 (por defecto: {DEFAULT_OUT_DIR}).",
    )
    parser.add_argument(
        "--skip-stream-errors",
        action="store_true",
        help="Omite PDFs con streams corruptos o demasiados tokens en vez de abortar todo el lote.",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    pdfs_dir: Path = args.pdfs_dir
    out_dir: Path = args.out_dir

    if not pdfs_dir.is_dir():
        sys.exit(f"ERROR: no encontré la carpeta de PDFs en {pdfs_dir}")

    pdf_files = sorted(pdfs_dir.glob("*.pdf"))
    if not pdf_files:
        sys.exit(f"ERROR: no hay archivos .pdf en {pdfs_dir}")

    registros: list[tuple[str, dict[str, Any]]] = []
    omitidos: list[tuple[str, str]] = []

    for pdf_path in pdf_files:
        if not pdf_path.name:
            sys.exit(f"ERROR: archivo PDF sin nombre válido en {pdfs_dir}")

        try:
            reader = PdfReader(str(pdf_path))
            texto_inicial = extraer_texto_paginas(
                reader, inicio=0, fin=PAGINAS_DETECCION_INICIAL
            )
        except Exception as exc:
            if args.skip_stream_errors:
                omitidos.append((pdf_path.name, str(exc)))
                continue
            sys.exit(f"ERROR al leer '{pdf_path.name}': {exc}")

        if not es_guia_0(texto_inicial):
            continue

        try:
            texto_resto = extraer_texto_paginas(
                reader, inicio=PAGINAS_DETECCION_INICIAL, fin=None
            )
            texto_completo = f"{texto_inicial}\n{texto_resto}".strip()
            registro = construir_registro_guia_0(pdf_path, texto_completo)
        except Exception as exc:
            if args.skip_stream_errors:
                omitidos.append((pdf_path.name, str(exc)))
                continue
            sys.exit(f"ERROR al procesar Guía 0 '{pdf_path.name}': {exc}")

        out_name = f"{pdf_path.stem}.json"
        registros.append((out_name, registro))

    if not registros:
        sys.exit(f"ERROR: no se detectó ninguna Guía 0 en {pdfs_dir}")

    out_names = [name for name, _ in registros]
    duplicated = sorted({n for n in out_names if out_names.count(n) > 1})
    if duplicated:
        sys.exit(f"ERROR: nombres de salida repetidos: {', '.join(duplicated)}")

    guia_ids = [reg["guia_id"] for _, reg in registros]
    dup_ids = sorted({gid for gid in guia_ids if guia_ids.count(gid) > 1})
    if dup_ids:
        sys.exit(f"ERROR: guia_id duplicados entre Guías 0: {', '.join(dup_ids)}")

    out_dir.mkdir(parents=True, exist_ok=True)
    for out_name, registro in registros:
        destino = out_dir / out_name
        with destino.open("w", encoding="utf-8") as f:
            json.dump(registro, f, ensure_ascii=False, indent=2)
            f.write("\n")

    print(f"PDFs revisados : {len(pdf_files)}")
    print(f"Guías 0 válidas: {len(registros)}")
    if omitidos:
        print(f"PDFs omitidos  : {len(omitidos)}")
        for nombre_pdf, razon in omitidos:
            print(f"  ! {nombre_pdf}: {razon}")
    print(f"Destino        : {out_dir}")
    for out_name, registro in registros:
        print(f"  - {out_name} -> {registro['guia_id']} ({registro['grado']}) | ISBN: {registro['isbn'] or 'N/D'}")


if __name__ == "__main__":
    main()
