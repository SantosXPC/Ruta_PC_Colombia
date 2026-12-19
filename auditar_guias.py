#!/usr/bin/env python3
"""Audita los JSON individuales de guías contra el archivo consolidado (V4)."""
import json
import sys
from collections import Counter
from pathlib import Path

BASE = Path("/home/s4nt0s/PycharmProjects/Ruta_PC_Colombia/salida_json")
RUTA_CONSOLIDADO = BASE / "data" / "progresion_pensamiento_computacional_colombia-v4.json"
CARPETA_GUIAS = BASE / "guias"

CAMPOS_REVISAR = [
    "guia_id", "archivo_pdf", "isbn", "licencia", "grado", "grado_numerico",
    "guia", "guia_numerico", "tipo_guia", "perfil", "titulo",
    "identificacion_de-los_aprendizajes", "ejes_tematicos", "aprendizajes",
    "continuidad_guias", "conexiones",
]

CODIGOS_EJE = {
    "APAD": "Algoritmos, patrones, abstracción y descomposición",
    "LPD": "Lógica, programación y depuración",
    "PD": "Prácticas de datos",
    "CF": "Computación física",
    "MS": "Modelación y simulación",
    "IA": "Inteligencia artificial",
    "SMD": "Seguridad en el mundo digital",
    "EAP": "Equidad en el acceso y la participación en el mundo digital",
    "ECDI": "Ética y confiabilidad de los datos y la información",
}

MUESTRA = ["T.1", "5.6", "11.6"]


def esta_vacio(valor):
    if valor is None:
        return True
    if isinstance(valor, str):
        return valor.strip() == ""
    if isinstance(valor, (list, dict)):
        return len(valor) == 0
    return False


def cargar(ruta):
    with ruta.open(encoding="utf-8-sig") as f:
        return json.load(f)


def enlaces(guia):
    """Devuelve (origen, enlace) de continuidad_guias y conexiones."""
    for lado in ("anteriores", "siguientes"):
        for x in guia.get("continuidad_guias", {}).get(lado, []):
            yield "continuidad", x
        for bloque in guia.get("conexiones", []):
            for x in bloque.get("niveles_de_conexiones", {}).get(lado, []):
                yield "conexiones", x


def reportar(titulo, problemas):
    print(f"\n{titulo}: {len(problemas) or 'OK'}")
    for p in problemas[:15]:
        print(f"  - {p}")
    if len(problemas) > 15:
        print(f"  ... y {len(problemas) - 15} más")


def main():
    if not RUTA_CONSOLIDADO.is_file() or not CARPETA_GUIAS.is_dir():
        sys.exit(f"ERROR: revisa las rutas:\n  {RUTA_CONSOLIDADO}\n  {CARPETA_GUIAS}")

    consolidado = cargar(RUTA_CONSOLIDADO)
    guias = consolidado["guias"]
    total = len(guias)
    por_id = {g.get("guia_id"): g for g in guias}
    archivos = {p.name for p in CARPETA_GUIAS.glob("*.json")}
    esperados = {Path(g["archivo_pdf"]).stem + ".json": g
                 for g in guias if g.get("archivo_pdf")}

    print(f"Registros en consolidado : {total}")
    print(f"total_guias declarado    : {consolidado.get('total_guias')}")
    print(f"Archivos en guias/       : {len(archivos)}")

    # 1. Archivos individuales contra consolidado
    errores = [f"Falta: {n}" for n in sorted(set(esperados) - archivos)]
    errores += [f"Sobra: {n}" for n in sorted(archivos - set(esperados))]
    for nombre in sorted(archivos & set(esperados)):
        try:
            if cargar(CARPETA_GUIAS / nombre) != esperados[nombre]:
                errores.append(f"Contenido distinto: {nombre}")
        except (json.JSONDecodeError, UnicodeDecodeError) as e:
            errores.append(f"JSON inválido: {nombre} ({e})")
    reportar("Integridad de archivos", errores)

    # 2. Duplicados
    for campo in ("guia_id", "archivo_pdf", "isbn"):
        repetidos = [
            f"{valor}: {', '.join(g['guia_id'] for g in guias if g.get(campo) == valor)}"
            for valor, n in Counter(g.get(campo) for g in guias).items() if n > 1
        ]
        reportar(f"Valores repetidos en '{campo}'", repetidos)

    # 3. Cobertura
    print(f"\n--- Cobertura de campos en las {total} guías ---")
    for campo in CAMPOS_REVISAR:
        if campo == "conexiones":  # la estructura existe aunque no tenga enlaces
            llenos = sum(any(o == "conexiones" for o, _ in enlaces(g)) for g in guias)
        else:
            llenos = sum(not esta_vacio(g.get(campo)) for g in guias)
        print(f"  {campo:38s}: {llenos:2d}/{total} con datos")

    # 4. Coherencia interna
    errores = []
    for g in guias:
        gid = g["guia_id"]
        pref, num = gid.split(".")
        grado_num = 0 if pref == "T" else int(pref)
        grado = "Transición" if pref == "T" else f"Grado {pref}°"
        esperado = {"grado": grado, "grado_numerico": grado_num,
                    "guia": f"Guía {num}", "guia_numerico": int(num)}
        for campo, valor in esperado.items():
            if g.get(campo) != valor:
                errores.append(f"{gid}: {campo}={g.get(campo)!r}, esperado {valor!r}")
        ejes = [CODIGOS_EJE.get(c) for c in g.get("identificacion_de-los_aprendizajes", [])]
        if set(ejes) != set(g.get("ejes_tematicos", [])):
            errores.append(f"{gid}: los códigos no coinciden con ejes_tematicos")
    reportar("Coherencia de grado, guía y ejes", errores)

    # 5. Índice por eje
    errores = []
    indice = consolidado.get("indice_guias_por_eje", {})
    for eje in CODIGOS_EJE.values():
        en_indice = set(indice.get(eje, []))
        en_guias = {g["guia_id"] for g in guias if eje in g.get("ejes_tematicos", [])}
        if en_indice != en_guias:
            errores.append(f"{eje}: solo en índice {sorted(en_indice - en_guias)}, "
                           f"solo en guías {sorted(en_guias - en_indice)}")
    reportar("indice_guias_por_eje contra guías", errores)

    # 6. Enlaces entre guías
    rotos, titulos, formato = [], [], Counter()
    for g in guias:
        for origen, x in enlaces(g):
            destino = por_id.get(x.get("guia_id"))
            if destino is None:
                rotos.append(f"{g['guia_id']} -> {x.get('guia_id')} ({origen})")
                continue
            titulo = x.get("titulo") or x.get("titulo_guia")
            if titulo != destino.get("titulo"):
                titulos.append(f"{g['guia_id']} -> {x['guia_id']}: {titulo!r}")
            if x.get("grado") != destino.get("grado"):
                formato[origen] += 1
    reportar("Enlaces a guías inexistentes", rotos)
    reportar("Enlaces con título distinto al de la guía", titulos)
    print(f"\nEnlaces con 'grado' en formato distinto (ej. '2°' vs 'Grado 2°'): "
          f"{dict(formato) or 'Ninguno'}")

    print("\n--- Muestra rápida de 3 guías ---")
    for gid in MUESTRA:
        g = por_id.get(gid)
        if not g:
            continue
        print(f"\n[{gid} | {g.get('perfil')} | {g.get('tipo_guia')}] {g.get('titulo')}")
        print(f"  archivo_pdf    : {g.get('archivo_pdf')}")
        print(f"  ISBN           : {g.get('isbn')}")
        print(f"  ejes_tematicos : {g.get('ejes_tematicos')}")
        print(f"  aprendizajes   : {len(g.get('aprendizajes', []))}")


if __name__ == "__main__":
    main()
