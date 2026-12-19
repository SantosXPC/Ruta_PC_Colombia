import json
import time
from pathlib import Path
from pydantic import BaseModel, Field
from google import genai
from google.genai import types


# 1. Estructura JSON de salida para cada guía
class Sesion(BaseModel):
    numero: str
    modalidad: str = Field(description="Desconectada, Conectada, etc.")
    enfoque: str
    desarrollo: str


class GuiaPC(BaseModel):
    codigo: str
    titulo: str
    saberes_previos_requeridos: list[str]
    resumen_de_la_guia: str
    aprendizajes: list[str]
    secuencias_o_sesiones: list[Sesion]
    otros_datos_relevantes: list[str]


# 2. Correspondencia entre nombre de archivo PDF, código y título oficial
MAPA_GUIAS = {
    "articles-411744_recurso_1.pdf": ("T.0", "Guía introductoria a la colección del grado transición"),
    "articles-411755_recurso_1.pdf": ("T.1", "Nuestro cuerpo"),
    "articles-411766_recurso_1.pdf": ("T.2", "Los animales que nos gustan"),
    "articles-411777_recurso_1.pdf": ("T.3", "Un mundo de dinosaurios"),
    "articles-411788_recurso_1.pdf": ("T.4", "Artistas de formas y colores"),
    "articles-411799_recurso_1.pdf": ("T.5", "Come galletas"),

    "articles-411810_recurso_1.pdf": ("1.0", "Guía introductoria a la colección del grado 1°"),
    "articles-411821_recurso_1.pdf": ("1.1", "¡Vamos a la escuela!"),
    "articles-411822_recurso_1.pdf": ("1.2", "Patrones y pulseras"),
    "articles-411745_recurso_1.pdf": ("1.3", "Una abeja en búsqueda de una flor"),
    "articles-411746_recurso_1.pdf": ("1.4", "Clasifiquemos y contemos"),
    "articles-411747_recurso_1.pdf": ("1.5", "Tecnología digital a mi alrededor"),

    "articles-411748_recurso_1.pdf": ("2.0", "Guía introductoria a la colección del grado 2°"),
    "articles-411749_recurso_1.pdf": ("2.1", "Vamos a bailar"),
    "articles-411750_recurso_1.pdf": ("2.2", "Las misiones: nuevos lenguajes"),
    "articles-411751_recurso_1.pdf": ("2.3", "Una fiesta de cumpleaños"),
    "articles-411752_recurso_1.pdf": ("2.4", "Animando historias"),
    "articles-411753_recurso_1.pdf": ("2.5", "Las pantallas y yo"),

    "articles-411754_recurso_1.pdf": ("3.0", "Guía introductoria a la colección de grado 3°"),
    "articles-411756_recurso_1.pdf": ("3.1", "Un lenguaje para hablar con los computadores"),
    "articles-411757_recurso_1.pdf": ("3.2", "El lado creativo"),
    "articles-411758_recurso_1.pdf": ("3.3", "¡Por las ramas!"),
    "articles-411759_recurso_1.pdf": ("3.4", "¡Te cuento!"),
    "articles-411760_recurso_1.pdf": ("3.5", "¡Estamos seguros!"),

    "articles-411761_recurso_1.pdf": ("4.0", "Guía introductoria a la colección de grado 4°"),
    "articles-411762_recurso_1.pdf": ("4.1", "Figuras y mosaicos"),
    "articles-411763_recurso_1.pdf": ("4.2", "¡Qué ruido!"),
    "articles-411764_recurso_1.pdf": ("4.3", "Muchos problemas, una solución"),
    "articles-411765_recurso_1.pdf": ("4.4", "A que te cojo ratón"),
    "articles-411767_recurso_1.pdf": ("4.5", "Imágenes reales o realistas"),

    "articles-411768_recurso_1.pdf": ("5.0", "Guía introductoria a la colección de grado 5°"),
    "articles-411769_recurso_1.pdf": ("5.1", "Luces, códigos y mensajes visuales: introducción a MakeCode"),
    "articles-411770_recurso_1.pdf": ("5.2", "Salvando a las tortugas: bucles"),
    "articles-411771_recurso_1.pdf": ("5.3", "Saliendo de un laberinto con ayuda de un algoritmo: condicionales"),
    "articles-411772_recurso_1.pdf": ("5.4", "¿\"Pescadores\" de datos?"),
    "articles-411773_recurso_1.pdf": ("5.5", "Máquinas que aprenden"),
    "articles-411774_recurso_1.pdf": ("5.6", "Evaluación y proyectos"),

    "articles-411775_recurso_1.pdf": ("6.0", "Guía introductoria a la colección de grado 6°"),
    "articles-411776_recurso_1.pdf": ("6.1", "Certezas en la incertidumbre"),
    "articles-411778_recurso_1.pdf": ("6.2", "¿Cómo se propagan los virus?"),
    "articles-411779_recurso_1.pdf": ("6.3", "Invernaderos"),
    "articles-411780_recurso_1.pdf": ("6.4", "Congélate"),
    "articles-411781_recurso_1.pdf": ("6.5", "Entrenando algoritmos"),
    "articles-411782_recurso_1.pdf": ("6.6", "Evaluación y proyectos"),

    "articles-411783_recurso_1.pdf": ("7.0", "Guía introductoria a la colección de grado 7°"),
    "articles-411784_recurso_1.pdf": ("7.1", "Domina las condiciones"),
    "articles-411785_recurso_1.pdf": ("7.2", "Arreglos que ayudan"),
    "articles-411786_recurso_1.pdf": ("7.3", "Simulaciones azarosas"),
    "articles-411787_recurso_1.pdf": ("7.4", "Tiempo atmosférico y clima"),
    "articles-411789_recurso_1.pdf": ("7.5", "El algoritmo de YouTube"),
    "articles-411790_recurso_1.pdf": ("7.6", "Evaluación y proyectos"),

    "articles-411791_recurso_1.pdf": ("8.0", "Guía introductoria a la colección de grado 8°"),
    "articles-411792_recurso_1.pdf": ("8.1", "Helicóptero marciano: arreglos y funciones"),
    "articles-411793_recurso_1.pdf": ("8.2", "Llegar más rápido: arreglos y grafos"),
    "articles-411794_recurso_1.pdf": ("8.3", "Interactuando con el medio: pines y sensores"),
    "articles-411795_recurso_1.pdf": ("8.4", "Experimentos físicos y en simulación: modelos computacionales"),
    "articles-411796_recurso_1.pdf": ("8.5", "Asistente virtual"),
    "articles-411797_recurso_1.pdf": ("8.6", "Evaluación y proyectos"),

    "articles-411798_recurso_1.pdf": ("9.0", "Guía introductoria a la colección de grado 9°"),
    "articles-411800_recurso_1.pdf": ("9.1", "Programación en la naturaleza"),
    "articles-411801_recurso_1.pdf": ("9.2", "Datos en todas partes"),
    "articles-411802_recurso_1.pdf": ("9.3", "Modelando y simulando la naturaleza"),
    "articles-411803_recurso_1.pdf": ("9.4", "Encuentro con Python"),
    "articles-411804_recurso_1.pdf": ("9.5", "Juegos en Python"),
    "articles-411805_recurso_1.pdf": ("9.6", "Evaluación y proyectos"),

    "articles-411806_recurso_1.pdf": ("10.0", "Guía introductoria a la colección de grado 10°"),
    "articles-411807_recurso_1.pdf": ("10.1", "Certezas en la incertidumbre"),
    "articles-411808_recurso_1.pdf": ("10.2", "Listas en Python"),
    "articles-411809_recurso_1.pdf": ("10.3", "Desde mi perspectiva"),
    "articles-411811_recurso_1.pdf": ("10.4", "Recolecta de datos"),
    "articles-411812_recurso_1.pdf": ("10.5", "Funciones en Python"),
    "articles-411813_recurso_1.pdf": ("10.6", "Evaluación y proyectos"),

    "articles-411814_recurso_1.pdf": ("11.0", "Guía introductoria a la colección de grado 11°"),
    "articles-411815_recurso_1.pdf": ("11.1", "IA en el día a día"),
    "articles-411816_recurso_1.pdf": ("11.2", "Los datos del mundo"),
    "articles-411817_recurso_1.pdf": ("11.3", "Parqueaderos"),
    "articles-411818_recurso_1.pdf": ("11.4", "Pasar rápido"),
    "articles-411819_recurso_1.pdf": ("11.5", "Científicas(os) en las aulas"),
    "articles-411820_recurso_1.pdf": ("11.6", "Evaluación y proyectos"),
}

CARPETA_PDFS = Path("/home/s4nt0s/PycharmProjects/Ruta_PC_Colombia/guias_mintic_oficial")
CARPETA_SALIDA = Path("/home/s4nt0s/PycharmProjects/Ruta_PC_Colombia/salida_json/extendido")
CARPETA_SALIDA.mkdir(parents=True, exist_ok=True)

# Configuración de reintentos y selección manual
PAUSA_SEGUNDOS = 6
ESPERA_REINTENTO_429 = 30
# Si está vacía [], procesa automáticamente todas las guías cuyo .json aún no exista.
# Si quieres forzar códigos específicos, ponlos aquí, ej: ["5.3", "8.1", "10.4"]
SOLO_CODIGOS = []


def generar_json_guia(client: genai.Client, pdf_path: Path, codigo: str, titulo: str) -> dict:
    prompt = (
        f"Analiza esta guía pedagógica completa de Pensamiento Computacional "
        f"(Código: {codigo} | Título: {titulo}). "
        "Sé lo más preciso posible y redáctalo de forma clara y estructurada en español:\n"
        "1. Saberes previos requeridos (qué debe verificar el docente antes de planificar la clase).\n"
        "2. Resumen de la guía.\n"
        "3. Aprendizajes (generales, ejes y esperados por sesión si están disponibles).\n"
        "4. Secuencias o sesiones (detalle de cada sesión: número, modalidad, enfoque y actividades).\n"
        "5. Cualquier otro dato relevante (conexión con otras áreas, glosario, materiales, autoría/licencia)."
    )

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=[
            types.Part.from_bytes(
                data=pdf_path.read_bytes(),
                mime_type="application/pdf",
            ),
            prompt,
        ],
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=GuiaPC,
            temperature=0.2,
        ),
    )
    data = json.loads(response.text)
    data["codigo"] = codigo
    data["titulo"] = titulo
    return data


def procesar_todas():
    client = genai.Client()
    fallidos = []
    procesados = 0

    for pdf_path in sorted(CARPETA_PDFS.rglob("*.pdf")):
        if CARPETA_SALIDA in pdf_path.parents:
            continue

        codigo, titulo = MAPA_GUIAS.get(pdf_path.name, (pdf_path.stem, pdf_path.stem))
        salida_path = CARPETA_SALIDA / f"{codigo}.json"

        # Modo selectivo manual vs. automático de faltantes
        if SOLO_CODIGOS:
            if codigo not in SOLO_CODIGOS:
                continue
        elif salida_path.exists() and salida_path.stat().st_size > 0:
            continue

        print(f"Procesando {pdf_path.name} -> {codigo}.json ...")
        exito = False
        for intento in range(1, 3):  # Hasta 2 intentos por guía
            try:
                data = generar_json_guia(client, pdf_path, codigo, titulo)
                salida_path.write_text(
                    json.dumps(data, ensure_ascii=False, indent=2),
                    encoding="utf-8",
                )
                print(f"Guardado: {salida_path.name}")
                procesados += 1
                exito = True
                time.sleep(PAUSA_SEGUNDOS)
                break
            except Exception as exc:
                msg = str(exc)
                if "429" in msg and intento == 1:
                    print(f"Límite temporal (429) en {codigo}. Esperando {ESPERA_REINTENTO_429}s para reintentar...")
                    time.sleep(ESPERA_REINTENTO_429)
                else:
                    print(f"Error en {pdf_path.name} ({codigo}): {exc}")
                    break

        if not exito:
            fallidos.append(codigo)

    print("\n--- Resumen ---")
    print(f"Generados en esta ejecución: {procesados}")
    if fallidos:
        print(f"Siguen faltando ({len(fallidos)}): {fallidos}")
    else:
        print("No quedaron guías pendientes.")


if __name__ == "__main__":
    procesar_todas()
