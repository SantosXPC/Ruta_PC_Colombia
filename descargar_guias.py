import os
import re
import time
import urllib.parse
import urllib.request

BASE_SUBSITIO = "https://mintic.gov.co/colombiaprograma/847/"
URL_CATALOGO = BASE_SUBSITIO + "w3-propertyvalue-1015295.html"
URL_PROGRESION = BASE_SUBSITIO + "w3-propertyvalue-1000095.html"
CARPETA_DESTINO = "guias_mintic_oficial"

os.makedirs(CARPETA_DESTINO, exist_ok=True)
headers = {"User-Agent": "Mozilla/5.0"}


def normalizar_url(enlace):
  # Si el enlace empieza con /colombiaprograma/..., se une a la raíz del dominio
  if enlace.startswith("/"):
    return urllib.parse.urljoin("https://mintic.gov.co", enlace)
  # Si es relativo (ej. w3-article-411786.html), se une dentro de /colombiaprograma/847/
  return urllib.parse.urljoin(BASE_SUBSITIO, enlace)


def escanear_pagina(url_pagina):
  req = urllib.request.Request(url_pagina, headers=headers)
  html = urllib.request.urlopen(req).read().decode("utf-8", errors="ignore")
  # Busca fichas de artículos y subcategorías dentro del subsitio
  articulos = set(re.findall(r'href=["\']([^"\']*w3-article-\d+\.html)', html))
  # Busca archivos tanto .pdf como .docx (ej. articles-438513_recurso_1.docx)
  archivos = set(
      re.findall(
          r'href=["\']([^"\']*articles-\d+_recurso_\d+\.(?:pdf|docx))',
          html,
          re.IGNORECASE,
      )
  )
  return articulos, archivos


print("Escaneando el catálogo de Colombia Programa...")
art_1, arch_1 = escanear_pagina(URL_CATALOGO)
art_2, arch_2 = escanear_pagina(URL_PROGRESION)

todos_articulos = art_1.union(art_2)
todos_archivos = arch_1.union(arch_2)

for art in sorted(todos_articulos):
  url_ficha = normalizar_url(art)
  try:
    _, archivos_ficha = escanear_pagina(url_ficha)
    todos_archivos.update(archivos_ficha)
    time.sleep(0.5)
  except Exception as e:
    print(f"Saltando {url_ficha}: {e}")

print(
    f"Se encontraron {len(todos_archivos)} documentos oficiales (PDF y DOCX)."
    " Descargando..."
)

for arch in sorted(todos_archivos):
  url_descarga = normalizar_url(arch)
  nombre_archivo = os.path.join(CARPETA_DESTINO, url_descarga.split("/")[-1])
  if not os.path.exists(nombre_archivo):
    try:
      req = urllib.request.Request(url_descarga, headers=headers)
      with urllib.request.urlopen(req) as resp, open(
          nombre_archivo, "wb"
      ) as out:
        out.write(resp.read())
      print(f"Descargado: {nombre_archivo}")
      time.sleep(1.0)
    except Exception as e:
      print(f"Error con {url_descarga}: {e}")

print("¡Descarga completada!")