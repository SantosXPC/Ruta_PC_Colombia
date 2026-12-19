import json
import os
import re
import time
import pypdf.generic._data_structures as _ds
from pypdf import PdfReader


def _desactivar_limite_tokens(self, *args, **kwargs):
    return None


_ds.ContentStream._check_limits = _desactivar_limite_tokens

CARPETA_80_PDF = "guias_mintic_oficial"
CARPETA_BASE_SALIDA = "salida_json"
CARPETA_SALIDA_GUIAS = os.path.join(CARPETA_BASE_SALIDA, "guias")
ARCHIVO_CONSOLIDADO = os.path.join(
    CARPETA_BASE_SALIDA, "data", "pensamiento_computacional.json"
)

os.makedirs(CARPETA_SALIDA_GUIAS, exist_ok=True)
os.makedirs(os.path.dirname(ARCHIVO_CONSOLIDADO), exist_ok=True)

EJES_OFICIALES = [
    "Algoritmos, patrones, abstracción y descomposición",
    "Lógica, programación y depuración",
    "Prácticas de datos",
    "Computación física",
    "Modelación y simulación",
    "Inteligencia artificial",
    "Seguridad en el mundo digital",
    "Equidad en el acceso y la participación en el mundo digital",
    "Ética y confiabilidad de los datos y la información",
]

NORMALIZACION_EJES = {
    "Práctica de Datos": "Prácticas de datos",
    "Práctica de datos": "Prácticas de datos",
    "Modelación y Simulación": "Modelación y simulación",
    "Modelado y simulación": "Modelación y simulación",
}

CONEXIONES_POSTER = [
    ("T.2", "Prácticas de datos"),
    ("3.5", "Ética y confiabilidad de los datos y la información"),
    ("4.5", "Ética y confiabilidad de los datos y la información"),
    ("Computación física", "5.1"),
    ("Computación física", "5.3"),
    ("Computación física", "5.6"),
    ("Equidad en el acceso y la participación en el mundo digital", "5.5"),
    ("Algoritmos, patrones, abstracción y descomposición", "6.3"),
    ("Computación física", "6.1"),
    ("Modelación y simulación", "6.2"),
    ("Modelación y simulación", "6.4"),
    ("Equidad en el acceso y la participación en el mundo digital", "6.5"),
    ("Equidad en el acceso y la participación en el mundo digital", "6.6"),
    ("Lógica, programación y depuración", "7.6"),
    ("Computación física", "7.6"),
    ("Modelación y simulación", "7.3"),
    ("Seguridad en el mundo digital", "7.5"),
    ("Equidad en el acceso y la participación en el mundo digital", "7.5"),
    ("Lógica, programación y depuración", "8.5"),
    ("Computación física", "8.6"),
    ("Equidad en el acceso y la participación en el mundo digital", "8.5"),
    ("Lógica, programación y depuración", "9.6"),
    ("Equidad en el acceso y la participación en el mundo digital", "9.2"),
    ("Lógica, programación y depuración", "10.6"),
    ("Computación física", "10.6"),
    ("Prácticas de datos", "10.3"),
    ("Computación física", "10.4"),
    ("Modelación y simulación", "10.1"),
    ("Computación física", "11.3"),
    ("Computación física", "11.6"),
    ("Prácticas de datos", "11.5"),
    ("Equidad en el acceso y la participación en el mundo digital", "11.2"),
]

EJE_BASE_POR_CODIGO = {
    "T.1": "Algoritmos, patrones, abstracción y descomposición",
    "T.2": "Algoritmos, patrones, abstracción y descomposición",
    "T.3": "Algoritmos, patrones, abstracción y descomposición",
    "T.4": "Algoritmos, patrones, abstracción y descomposición",
    "T.5": "Algoritmos, patrones, abstracción y descomposición",
    "1.1": "Algoritmos, patrones, abstracción y descomposición",
    "1.2": "Algoritmos, patrones, abstracción y descomposición",
    "1.3": "Lógica, programación y depuración",
    "1.4": "Prácticas de datos",
    "1.5": "Seguridad en el mundo digital",
    "2.1": "Algoritmos, patrones, abstracción y descomposición",
    "2.2": "Lógica, programación y depuración",
    "2.3": "Prácticas de datos",
    "2.4": "Lógica, programación y depuración",
    "2.5": "Seguridad en el mundo digital",
    "3.1": "Lógica, programación y depuración",
    "3.2": "Lógica, programación y depuración",
    "3.3": "Prácticas de datos",
    "3.4": "Lógica, programación y depuración",
    "3.5": "Seguridad en el mundo digital",
    "4.1": "Lógica, programación y depuración",
    "4.2": "Computación física",
    "4.3": "Lógica, programación y depuración",
    "4.4": "Lógica, programación y depuración",
    "4.5": "Seguridad en el mundo digital",
    "5.1": "Lógica, programación y depuración",
    "5.2": "Lógica, programación y depuración",
    "5.3": "Lógica, programación y depuración",
    "5.4": "Seguridad en el mundo digital",
    "5.5": "Inteligencia artificial",
    "5.6": "Computación física",
    "6.1": "Lógica, programación y depuración",
    "6.2": "Lógica, programación y depuración",
    "6.3": "Computación física",
    "6.4": "Lógica, programación y depuración",
    "6.5": "Inteligencia artificial",
    "6.6": "Equidad en el acceso y la participación en el mundo digital",
    "7.1": "Lógica, programación y depuración",
    "7.2": "Computación física",
    "7.3": "Lógica, programación y depuración",
    "7.4": "Prácticas de datos",
    "7.5": "Inteligencia artificial",
    "7.6": "Seguridad en el mundo digital",
    "8.1": "Lógica, programación y depuración",
    "8.2": "Lógica, programación y depuración",
    "8.3": "Computación física",
    "8.4": "Modelación y simulación",
    "8.5": "Inteligencia artificial",
    "8.6": "Computación física",
    "9.1": "Computación física",
    "9.2": "Prácticas de datos",
    "9.3": "Modelación y simulación",
    "9.4": "Lógica, programación y depuración",
    "9.5": "Lógica, programación y depuración",
    "9.6": "Lógica, programación y depuración",
    "10.1": "Prácticas de datos",
    "10.2": "Lógica, programación y depuración",
    "10.3": "Equidad en el acceso y la participación en el mundo digital",
    "10.4": "Prácticas de datos",
    "10.5": "Lógica, programación y depuración",
    "10.6": "Lógica, programación y depuración",
    "11.1": "Inteligencia artificial",
    "11.2": "Prácticas de datos",
    "11.3": "Computación física",
    "11.4": "Computación física",
    "11.5": "Modelación y simulación",
    "11.6": "Computación física",
}

PATRON_CODIGO = re.compile(r"^(?:T|[1-9]|1[0-1])\.\d+$")

LINEAS_RUIDO_APRENDIZAJE = re.compile(
    r"^(?:"
    r"\d+%|\d+|"
    r"duraci[oó]n\s+sugerida|"
    r"material\s+para\s+la\s+sesi[oó]n|"
    r"material\s+docente:?|"
    r"material\s+por\s+grupo:?|"
    r"material\s+por\s+estudiante:?|"
    r"anexos?\s+\d.*|"
    r"transici[oó]n\b.*|"
    r"grado\s+\d+.*|"
    r"gu[ií]a\s+\d+.*|"
    r"sesi[oó]n\s+\d+.*|"
    r"docentes?|estudiantes?|"
    r"educaci[oó]n|tic|british|council|colombia|programa|"
    r"</?colombia.*|\{el\s+c[oó]digo.*|"
    r"con\s+las\s+actividades\s+de\s+esta\s+sesi[oó]n.*|"
    r"espera\s+que\s+.*\ben:?$"
    r")$",
    re.IGNORECASE,
)


def normalizar_eje(nombre):
    limpio = re.sub(r"\s+", " ", nombre).strip()
    return NORMALIZACION_EJES.get(limpio, limpio)


def leer_paginas_pdf(ruta_pdf):
    lector = PdfReader(ruta_pdf)
    paginas = []
    for indice, pagina in enumerate(lector.pages, start=1):
        try:
            texto = (pagina.extract_text() or "").strip()
        except Exception as err:
            print(
                f"  Aviso: página {indice} omitida en "
                f"{os.path.basename(ruta_pdf)} ({err})",
                flush=True,
            )
            texto = ""
        paginas.append(texto)
    return paginas


def es_pdf_progresion(texto_inicial):
    return "Progresión de aprendizajes desde transición hasta 11" in texto_inicial


def es_evaluacion_y_proyectos(texto, codigo=""):
    if codigo.endswith(".6"):
        return True
    return bool(re.search(r"evaluaci[oó]n\s+y\s+proyectos", texto, re.IGNORECASE))


def parsear_poster_progresion(paginas):
    texto = "\n".join(paginas)
    lineas = [l.strip() for l in texto.splitlines() if l.strip()]
    entradas = {}
    codigo_actual = None

    for idx, linea in enumerate(lineas):
        m = re.match(r"^((?:T|[1-9]|1[0-1])\.\d+)\s+(.*)$", linea)
        if m:
            codigo_actual = m.group(1)
            titulo_partes = [m.group(2).strip()]
            j = idx + 1
            while j < len(lineas):
                sig = lineas[j]
                if (
                    sig.startswith("•")
                    or re.match(r"^N[0-2]\s*[-–]", sig)
                    or re.match(r"^(?:T|[1-9]|1[0-1])\.\d+\s+", sig)
                    or sig.startswith("Guía 0")
                ):
                    break
                titulo_partes.append(sig)
                j += 1
            titulo_completo = re.sub(r"\s+", " ", " ".join(titulo_partes)).strip()
            entradas[codigo_actual] = {
                "tema_en_poster": f"{codigo_actual} {titulo_completo}",
                "items_literales_poster": [],
            }
        elif codigo_actual and (
            linea.startswith("•") or re.match(r"^N[0-2]\s*[-–]", linea)
        ):
            item = linea.lstrip("•").strip()
            if item:
                entradas[codigo_actual]["items_literales_poster"].append(item)

    for datos in entradas.values():
        items = datos["items_literales_poster"]
        datos["descripcion_breve_poster"] = "; ".join(items) + ("." if items else "")
    return entradas


def construir_mapa_conexiones():
    entrantes = {}
    salientes = {}
    for origen_raw, destino_raw in CONEXIONES_POSTER:
        origen = (
            origen_raw
            if PATRON_CODIGO.match(origen_raw)
            else normalizar_eje(origen_raw)
        )
        destino = (
            destino_raw
            if PATRON_CODIGO.match(destino_raw)
            else normalizar_eje(destino_raw)
        )
        if PATRON_CODIGO.match(destino):
            entrantes.setdefault(destino, []).append(origen)
        if PATRON_CODIGO.match(origen):
            salientes.setdefault(origen, []).append(destino)
    return entrantes, salientes


def adaptar_texto_a_docente(texto):
    if not texto:
        return ""
    limpio = re.sub(r"\s+", " ", texto).strip()
    reemplazos = [
        (
            r"^Hoy vamos a trabajar sobre algo muy importante:\s*",
            "Los estudiantes trabajan sobre ",
        ),
        (r"^Hoy vamos a trabajar\s+", "Los estudiantes trabajan "),
        (r"\bHaz un repaso\b", "El docente puede orientar un repaso"),
        (r"\bpodrías organizar\b", "el docente puede organizar"),
        (r"\bpregunta por\b", "indagar por"),
        (r"\bReúna a sus estudiantes\b", "El docente reúne a los estudiantes"),
        (r"\bPregúnteles\b", "indaga"),
        (r"\bSi lo desea, puede\b", "El docente puede"),
        (r"\bsus estudiantes\b", "los estudiantes"),
    ]
    resultado = limpio
    for patron, reemplazo in reemplazos:
        resultado = re.sub(patron, reemplazo, resultado, flags=re.IGNORECASE)
    return resultado[0].upper() + resultado[1:] if resultado else ""


def extraer_bloque_seccion(texto, inicio_patron, fin_patrones):
    m = re.search(inicio_patron, texto, re.IGNORECASE)
    if not m:
        return ""
    resto = texto[m.end() :]
    corte = len(resto)
    for fp in fin_patrones:
        mf = re.search(fp, resto, re.IGNORECASE)
        if mf and mf.start() < corte:
            corte = mf.start()
    return re.sub(r"\s+", " ", resto[:corte]).strip()


def extraer_lista_por_lineas(bloque):
    if not bloque:
        return []
    return [
        p.strip(" •-\t")
        for p in re.split(r"(?:\n|•|\.(?=\s+[A-ZÁÉÍÓÚÑ]))", bloque)
        if len(p.strip(" •-\t")) > 3
    ]


def detectar_grado_y_guia(texto_portada, nombre_archivo):
    grado = ""
    prefijo = ""
    if re.search(r"Transici[oó]n", texto_portada, re.IGNORECASE):
        grado = "Transición"
        prefijo = "T"
    else:
        mg = re.search(r"Grado\s*(\d+)\s*[°º]?", texto_portada, re.IGNORECASE)
        if mg:
            grado = f"Grado {mg.group(1)}°"
            prefijo = mg.group(1)

    m_guia = re.search(r"Gu[ií]a\s*(\d+)", texto_portada, re.IGNORECASE)
    num_guia = m_guia.group(1) if m_guia else "0"
    guia = f"Guía {num_guia}"
    codigo = f"{prefijo}.{num_guia}" if prefijo else os.path.splitext(nombre_archivo)[0]

    perfil = (
        "Estudiantes"
        if re.search(r"\bEstudiantes\b", texto_portada, re.IGNORECASE)
        else "Docentes"
    )
    tipo_guia = "introductoria" if num_guia == "0" else "tematica"
    return grado, guia, codigo, perfil, tipo_guia


def extraer_ejes_encabezado(paginas, tipo_guia):
    if tipo_guia == "introductoria":
        texto_busqueda = " ".join(paginas[11:16])
    else:
        texto_busqueda = paginas[6] if len(paginas) > 6 else " ".join(paginas[:8])
    texto_norm = re.sub(r"\s+", " ", texto_busqueda)
    encontrados = []
    for eje in EJES_OFICIALES:
        variantes = [eje]
        if eje == "Modelación y simulación":
            variantes.append("Modelado y simulación")
        for v in variantes:
            if re.search(re.escape(v), texto_norm, re.IGNORECASE):
                encontrados.append(eje)
                break
    return encontrados


def extraer_resumen_guia(paginas, tipo_guia):
    if tipo_guia == "introductoria":
        bloque_intro = "\n".join(paginas[6:8])
        limpio = re.sub(r"\s+", " ", bloque_intro).strip()
        return limpio[:900].strip()

    pag_resumen = paginas[6] if len(paginas) > 6 else "\n".join(paginas[:9])
    resumen = extraer_bloque_seccion(
        pag_resumen,
        r"Resumen de la gu[ií]a",
        [r"Resumen de las sesiones", r"Si se requiere", r"Recomendaci[oó]n", r"Sesi[oó]n\s+1"],
    )
    if resumen and not resumen.lower().startswith("en esta sesión"):
        return resumen

    parrafos = re.findall(
        r"(En esta gu[ií]a[^\n]*(?:\n[^\n]+){0,6})",
        pag_resumen,
        re.IGNORECASE,
    )
    if parrafos:
        return re.sub(r"\s+", " ", parrafos[0]).strip()
    return resumen


def _limpiar_aprendizajes_portada(bloque):
    """Reconstruye ítems de aprendizaje aun cuando el PDF coloca columnas antes del encabezado."""
    if not bloque:
        return []
    texto = bloque.replace("\ufffe", "")
    lineas_crudas = [l.strip(" •-\t") for l in texto.splitlines() if l.strip(" •-\t")]
    lineas_utiles = []
    for linea in lineas_crudas:
        if LINEAS_RUIDO_APRENDIZAJE.match(linea):
            continue
        if re.match(r"^(?:\d+%\s*){2,3}$", linea):
            continue
        if len(linea) <= 2:
            continue
        if linea.startswith(("!", "¡!")) or linea.startswith("Π"):
            continue
        lineas_utiles.append(linea)

    if not lineas_utiles:
        return []

    items = []
    actual = ""
    for linea in lineas_utiles:
        if not actual:
            actual = linea
        elif actual.endswith("-"):
            actual = actual[:-1] + linea
        elif actual.endswith((".", "!", "?")):
            items.append(actual)
            actual = linea
        else:
            actual = f"{actual} {linea}"
    if actual:
        items.append(actual)

    return [re.sub(r"\s+", " ", it).strip() for it in items if len(it.strip()) > 6]


def extraer_aprendizajes_de_bloque_sesion(bloque):
    # 1. Intento directo después de "Aprendizajes esperados"
    cand_1 = extraer_lista_por_lineas(
        extraer_bloque_seccion(
            bloque,
            r"Aprendizajes esperados",
            [
                r"Duraci[oó]n sugerida",
                r"Material para la sesi[oó]n",
                r"Con las actividades de esta sesi[oó]n",
            ],
        )
    )
    if cand_1:
        return cand_1

    # 2. Intento después de "se espera que puedas avanzar / sus estudiantes progresen en:"
    cand_2 = _limpiar_aprendizajes_portada(
        extraer_bloque_seccion(
            bloque,
            r"se espera que (?:puedas avanzar|sus estudiantes progresen|progresen|avances) en:",
            [
                r"Material para la sesi[oó]n",
                r"Duraci[oó]n sugerida",
                r"Lo que sabemos",
            ],
        ).replace(". ", ".\n")
    )
    if cand_2:
        return cand_2

    # 3. Respaldo para portadas en doble columna (como T.4 Docentes), donde los ítems salen antes de "Aprendizajes esperados"
    portada_sesion = bloque[:1200]
    m_ap = re.search(r"Aprendizajes esperados", portada_sesion, re.IGNORECASE)
    if m_ap:
        antes = portada_sesion[: m_ap.start()]
        cand_3 = _limpiar_aprendizajes_portada(antes)
        if cand_3:
            return cand_3

    return []


def extraer_resumen_sesiones_portada(paginas):
    """Extrae descripciones de 'Resumen de las sesiones' (págs. 6 a 8) como respaldo final."""
    zona = "\n".join(paginas[5:9])
    m = re.search(r"Resumen de las sesiones", zona, re.IGNORECASE)
    if not m:
        return {}
    resto = zona[m.end() : m.end() + 4500]
    partes = re.split(r"(?=\bSesi[oó]n\s+\d+(?:\s*-\s*\d+)?\b)", resto)
    mapa = {}
    for p in partes[1:]:
        mh = re.match(r"(Sesi[oó]n\s+\d+(?:\s*-\s*\d+)?)\s*(.*)", p, re.DOTALL)
        if not mh:
            continue
        nombre = re.sub(r"\s+", " ", mh.group(1)).strip()
        cuerpo = mh.group(2)
        for corte_pat in [
            r"Si se requiere",
            r"Recomendaci[oó]n",
            r"\bNota\b",
            r"\bEvaluaci[oó]n\b",
            r"Preparaci[oó]n de materiales",
            r"Conexiones con las dimensiones",
            r"Identificaci[oó]n de",
        ]:
            mc = re.search(corte_pat, cuerpo, re.IGNORECASE)
            if mc:
                cuerpo = cuerpo[: mc.start()]
        cuerpo_limpio = re.sub(r"\s+", " ", cuerpo).strip()
        if len(cuerpo_limpio) > 15 and nombre not in mapa:
            mapa[nombre] = cuerpo_limpio
    return mapa


def extraer_sesiones(paginas, tipo_guia):
    if tipo_guia == "introductoria":
        return []
    resumenes_portada = extraer_resumen_sesiones_portada(paginas)
    sesiones = []
    texto_total = "\n".join(paginas[7:])
    bloques = re.split(
        r"(?=\bSesi[oó]n\s+\d+(?:\s*-\s*\d+)?\b)", texto_total
    )
    vistos = set()

    for bloque in bloques[1:]:
        m_head = re.match(r"(Sesi[oó]n\s+\d+(?:\s*-\s*\d+)?)", bloque)
        if not m_head:
            continue
        nombre_sesion = m_head.group(1).strip()
        if nombre_sesion in vistos:
            continue
        vistos.add(nombre_sesion)

        aprendizajes = extraer_aprendizajes_de_bloque_sesion(bloque)

        mat_docente = extraer_lista_por_lineas(
            extraer_bloque_seccion(
                bloque,
                r"Material docente\s*:",
                [
                    r"Material por grupo\s*:",
                    r"Material por estudiante\s*:",
                    r"Lo que sabemos",
                ],
            )
        )
        mat_grupo = extraer_lista_por_lineas(
            extraer_bloque_seccion(
                bloque,
                r"Material por grupo\s*:",
                [r"Material por estudiante\s*:", r"Lo que sabemos"],
            )
        )
        mat_estudiante = extraer_lista_por_lineas(
            extraer_bloque_seccion(
                bloque,
                r"Material por estudiante\s*:",
                [r"Lo que sabemos", r"Manos a la obra", r"Antes de irnos"],
            )
        )
        anexos = sorted(set(re.findall(r"Anexo\s+\d+\.\d+", bloque)))

        sesiones.append({
            "sesion": nombre_sesion,
            "resumen": resumenes_portada.get(nombre_sesion, ""),
            "aprendizajes_esperados": aprendizajes,
            "material_para_la_sesion": {
                "material_docente": mat_docente,
                "material_por_grupo": mat_grupo,
                "material_por_estudiante": mat_estudiante,
            },
            "anexos_referenciados": anexos,
        })
    return sesiones


def construir_secuencia_guia(sesiones, aprendizajes_guia):
    secuencia = []
    vistos = set()
    for s in sesiones:
        fuentes = s["aprendizajes_esperados"] or (
            [s["resumen"]] if s.get("resumen") else []
        )
        for item in fuentes:
            limpio = item.strip()
            if limpio and limpio not in vistos:
                vistos.add(limpio)
                secuencia.append(limpio)
    if not secuencia and aprendizajes_guia:
        secuencia = list(aprendizajes_guia)
    return secuencia


def procesar_guia(
    ruta_pdf,
    paginas,
    mapa_poster,
    entrantes_poster,
    salientes_poster,
):
    portada = "\n".join(paginas[:2])
    creditos = paginas[2] if len(paginas) > 2 else ""
    texto_completo = "\n".join(paginas)
    nombre_archivo = os.path.basename(ruta_pdf)

    grado, guia, codigo, perfil, tipo_guia = detectar_grado_y_guia(
        portada, nombre_archivo
    )
    m_isbn = re.search(r"ISBN:\s*([0-9\-X]+)", creditos)
    isbn = m_isbn.group(1) if m_isbn else ""
    licencia = "CC BY-NC 4.0" if "CC BY-NC 4.0" in creditos else ""

    info_poster = mapa_poster.get(codigo, {})
    tema_progresion = ""
    if codigo.endswith(".6"):
        tema_progresion = "Evaluación y proyectos"
    elif info_poster.get("tema_en_poster"):
        tema_progresion = re.sub(
            rf"^{re.escape(codigo)}\s+", "", info_poster["tema_en_poster"]
        ).strip()
    elif tipo_guia == "introductoria":
        tema_progresion = f"Guía introductoria a la colección de {grado}"

    ejes_detectados = extraer_ejes_encabezado(paginas, tipo_guia)

    ejes_conexion = []
    if codigo in EJE_BASE_POR_CODIGO:
        ejes_conexion.append(EJE_BASE_POR_CODIGO[codigo])

    niveles_prelativos = []
    for origen in entrantes_poster.get(codigo, []):
        if PATRON_CODIGO.match(origen):
            if es_evaluacion_y_proyectos(tema_progresion, codigo):
                continue
            niveles_prelativos.append({
                "tipo_origen": "tema_progresion",
                "codigo_tema": origen,
                "strand": "",
                "nivel_habilidad": "",
            })
        else:
            if origen not in ejes_conexion:
                ejes_conexion.append(origen)
            niveles_prelativos.append({
                "tipo_origen": "eje_tematico",
                "codigo_tema": "",
                "strand": origen,
                "nivel_habilidad": "",
            })

    niveles_superlativos = []
    for destino in salientes_poster.get(codigo, []):
        if PATRON_CODIGO.match(destino):
            if es_evaluacion_y_proyectos(tema_progresion, codigo):
                continue
            niveles_superlativos.append({
                "tipo_destino": "tema_progresion",
                "codigo_tema": destino,
                "strand": "",
                "nivel_habilidad": "",
            })
        else:
            if destino not in ejes_conexion:
                ejes_conexion.append(destino)
            niveles_superlativos.append({
                "tipo_destino": "eje_tematico",
                "codigo_tema": "",
                "strand": destino,
                "nivel_habilidad": "",
            })

    lo_que_debemos_saber = extraer_bloque_seccion(
        texto_completo,
        r"Lo que sabemos,\s*lo que debemos saber",
        [r"Manos a la obra", r"Antes de irnos", r"Anexo\s+\d"],
    )
    si_se_requiere = extraer_bloque_seccion(
        texto_completo,
        r"Si se requiere",
        [r"Recomendaci[oó]n", r"Sesi[oó]n\s+1", r"Nota\b"],
    )
    recomendacion = extraer_bloque_seccion(
        texto_completo,
        r"Recomendaci[oó]n(?:es)?",
        [r"Sesi[oó]n\s+1", r"Nota\b", r"Evaluaci[oó]n\b"],
    )
    resumen_guia = extraer_resumen_guia(paginas, tipo_guia)
    adaptaciones = re.findall(
        r"Adaptaci[oó]n\s*\n([^\n]+(?:\n[^\n]+){0,3})", texto_completo
    )
    adaptaciones = [re.sub(r"\s+", " ", a).strip() for a in adaptaciones]

    aprendizajes_guia = extraer_lista_por_lineas(
        extraer_bloque_seccion(
            texto_completo,
            r"Aprendizajes\s+de la gu[ií]a",
            [r"Resumen de la gu[ií]a", r"Si se requiere"],
        )
    )
    sesiones = extraer_sesiones(paginas, tipo_guia)
    secuencia = construir_secuencia_guia(sesiones, aprendizajes_guia)

    return {
        "codigo_progresion": codigo,
        "isbn": isbn,
        "licencia": licencia,
        "grado": grado,
        "guia": guia,
        "tipo_guia": tipo_guia,
        "perfil": perfil,
        "tema_progresion": tema_progresion,
        "identificacion_de_los_aprendizajes": ejes_detectados,
        "progresion_aprendizajes": {
            "codigo": codigo,
            "ejes_tematicos": ejes_conexion or ejes_detectados[:1],
            "tema_en_poster": (
                f"{codigo} Evaluación y proyectos"
                if codigo.endswith(".6")
                else info_poster.get(
                    "tema_en_poster",
                    f"Guía 0 - {grado}"
                    if tipo_guia == "introductoria"
                    else f"{codigo} {tema_progresion}".strip(),
                )
            ),
            "descripcion_breve_poster": info_poster.get(
                "descripcion_breve_poster", ""
            ),
            "items_literales_poster": info_poster.get(
                "items_literales_poster", []
            ),
            "niveles_prelativos": niveles_prelativos,
            "niveles_superlativos": niveles_superlativos,
        },
        "aprendizajes_de_la_guia": aprendizajes_guia,
        "resumen_de_la_guia": resumen_guia,
        "secuencia_de_la_guia": secuencia,
        "lo_que_sabemos": "",
        "lo_que_debemos_saber": lo_que_debemos_saber,
        "lo_que_debemos_saber_modificado": adaptar_texto_a_docente(
            lo_que_debemos_saber
        ),
        "si_se_requiere": si_se_requiere,
        "si_se_requiere_modificado": adaptar_texto_a_docente(si_se_requiere),
        "recomendacion": recomendacion,
        "recomendacion_modificado": adaptar_texto_a_docente(recomendacion),
        "nota": extraer_bloque_seccion(
            texto_completo, r"\bNota\b", [r"Evaluaci[oó]n\b", r"Sesi[oó]n\s+\d"]
        ),
        "evaluacion": extraer_bloque_seccion(
            texto_completo,
            r"\bEvaluaci[oó]n\b",
            [r"Preparaci[oó]n de materiales", r"Sesi[oó]n\s+\d"],
        ),
        "preparacion_de_materiales_y_actividades": extraer_bloque_seccion(
            texto_completo,
            r"Preparaci[oó]n de materiales y actividades",
            [r"Conexiones con las dimensiones", r"Sesi[oó]n\s+1"],
        ),
        "conexiones_con_las_dimensiones_de_desarrollo": extraer_bloque_seccion(
            texto_completo,
            r"Conexiones con las dimensiones de desarrollo",
            [r"Sesi[oó]n\s+1"],
        ),
        "adaptaciones": adaptaciones,
        "vista_general_de_la_coleccion_del_grado": [],
        "sesiones": sesiones,
    }


def main():
    archivos_pdf = sorted(
        f for f in os.listdir(CARPETA_80_PDF) if f.lower().endswith(".pdf")
    )
    total_pdfs = len(archivos_pdf)
    print(f"Iniciando lectura de {total_pdfs} archivos PDF...", flush=True)

    cache_paginas = {}
    mapa_poster = {}

    for idx, nombre in enumerate(archivos_pdf, start=1):
        inicio = time.perf_counter()
        print(f"[{idx}/{total_pdfs}] Leyendo {nombre}...", end=" ", flush=True)
        ruta = os.path.join(CARPETA_80_PDF, nombre)
        paginas = leer_paginas_pdf(ruta)
        duracion = time.perf_counter() - inicio
        cache_paginas[nombre] = (ruta, paginas)
        if paginas and es_pdf_progresion(paginas[0]):
            mapa_poster = parsear_poster_progresion(paginas)
            print(
                f"OK (Póster de progresión, {len(paginas)} págs, {duracion:.2f}s)",
                flush=True,
            )
        else:
            print(f"OK ({len(paginas)} págs, {duracion:.2f}s)", flush=True)

    entrantes_poster, salientes_poster = construir_mapa_conexiones()
    consolidado = []

    for nombre, (ruta, paginas) in cache_paginas.items():
        if paginas and es_pdf_progresion(paginas[0]):
            continue
        documento = procesar_guia(
            ruta, paginas, mapa_poster, entrantes_poster, salientes_poster
        )
        consolidado.append(documento)

        nombre_salida = (
            f"{documento['codigo_progresion']}_{documento['perfil']}.json"
        )
        ruta_salida = os.path.join(CARPETA_SALIDA_GUIAS, nombre_salida)
        with open(ruta_salida, "w", encoding="utf-8") as f_out:
            json.dump(documento, f_out, ensure_ascii=False, indent=2)
        print(
            f"  -> JSON generado [{len(consolidado)}]: {nombre_salida}",
            flush=True,
        )

    with open(ARCHIVO_CONSOLIDADO, "w", encoding="utf-8") as f_all:
        json.dump(consolidado, f_all, ensure_ascii=False, indent=2)

    print(f"Guías procesadas: {len(consolidado)}", flush=True)
    print(f"JSON individuales: {CARPETA_SALIDA_GUIAS}/", flush=True)
    print(f"JSON consolidado: {ARCHIVO_CONSOLIDADO}", flush=True)


if __name__ == "__main__":
    main()