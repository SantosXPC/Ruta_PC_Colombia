import json
import os
from collections import Counter

RUTA_CONSOLIDADO = "salida_json/data/pensamiento_computacional.json"
CARPETA_GUIAS = "salida_json/guias"

CAMPOS_REVISAR = [
    "isbn",
    "tema_progresion",
    "identificacion_de_los_aprendizajes",
    "resumen_de_la_guia",
    "secuencia_de_la_guia",
    "lo_que_debemos_saber",
    "si_se_requiere",
    "recomendacion",
    "adaptaciones",
    "sesiones",
]


def esta_vacio(valor):
    if valor is None:
        return True
    if isinstance(valor, str):
        return valor.strip() == ""
    if isinstance(valor, (list, dict)):
        return len(valor) == 0
    return False


def main():
    with open(RUTA_CONSOLIDADO, "r", encoding="utf-8") as f:
        guias = json.load(f)

    archivos_ind = sorted(
        a for a in os.listdir(CARPETA_GUIAS) if a.endswith(".json")
    )
    print(f"Registros en consolidado : {len(guias)}")
    print(f"Archivos en guias/       : {len(archivos_ind)}")

    claves_unicas = Counter(
        f"{g.get('codigo_progresion')}_{g.get('perfil')}" for g in guias
    )
    repetidas = {k: v for k, v in claves_unicas.items() if v > 1}
    print(f"Claves codigo_perfil repetidas (sobrescritas en guias/): {repetidas or 'Ninguna'}")

    print("\n--- Cobertura de campos en las 79 guías ---")
    for campo in CAMPOS_REVISAR:
        llenos = sum(1 for g in guias if not esta_vacio(g.get(campo)))
        print(f"  {campo:38s}: {llenos:2d}/{len(guias)} con datos")

    sin_poster = [
        f"{g.get('codigo_progresion')}_{g.get('perfil')}"
        for g in guias
        if g.get("tipo_guia") == "tematica"
           and esta_vacio(g.get("progresion_aprendizajes", {}).get("tema_en_poster"))
    ]
    print(f"\nGuías temáticas sin ítems del póster ({len(sin_poster)}): {sin_poster}")

    eval_con_enlace_tema = [
        g.get("codigo_progresion")
        for g in guias
        if "evaluación y proyectos" in (g.get("tema_progresion") or "").lower()
        and any(
            x.get("codigo_tema")
            for x in g["progresion_aprendizajes"]["niveles_prelativos"]
            + g["progresion_aprendizajes"]["niveles_superlativos"]
        )
    ]
    print(
        "Guías de Evaluación y proyectos con enlace tema->tema: "
        f"{eval_con_enlace_tema or 'Ninguna (OK)'}"
    )

    print("\n--- Muestra rápida de 3 guías ---")
    preferidas = ["T.4_Docentes", "7.6_Estudiantes", "11.0_Docentes"]
    por_clave = {
        f"{g.get('codigo_progresion')}_{g.get('perfil')}": g for g in guias
    }
    muestra = [por_clave[k] for k in preferidas if k in por_clave]
    if len(muestra) < 3:
        for g in guias:
            if g not in muestra:
                muestra.append(g)
            if len(muestra) == 3:
                break

    for g in muestra:
        prog = g.get("progresion_aprendizajes", {})
        print(
            f"\n[{g.get('codigo_progresion')} | {g.get('perfil')} | {g.get('tipo_guia')}]"
        )
        print(f"  ISBN                : {g.get('isbn')!r}")
        print(f"  tema_progresion     : {g.get('tema_progresion')!r}")
        print(f"  ejes_tematicos      : {prog.get('ejes_tematicos')}")
        print(f"  items_poster        : {len(prog.get('items_literales_poster', []))}")
        print(f"  prelativos          : {len(prog.get('niveles_prelativos', []))}")
        print(f"  superlativos        : {len(prog.get('niveles_superlativos', []))}")
        print(f"  sesiones            : {len(g.get('sesiones', []))}")
        print(f"  adaptaciones        : {len(g.get('adaptaciones', []))}")
        resumen = g.get("resumen_de_la_guia", "")
        print(f"  resumen (180 chars) : {resumen[:180]!r}")


if __name__ == "__main__":
    main()