## Créditos y atribución
- Contenidos curriculares base: Colombia Programa · MinTIC & MEN (CC BY-NC 4.0).
- Idea de secuenciación por rutas inspirada en [`MrL832/topic-sequencing`](https://github.com/MrL832/topic-sequencing).
- Curaduría, adaptación docente y visor web: Santos Martínez M.

Ruta PC Colombia · Visor Curricular de Pensamiento Computacional

Visor web interactivo para explorar, secuenciar y consultar las guías oficiales de Pensamiento Computacional del programa Colombia Programa (MinTIC y Ministerio de Educación Nacional).

Propósito del proyecto

Esta herramienta organiza los recursos pedagógicos oficiales en rutas de aprendizaje visuales (grafos dirigidos acíclicos o DAG) y ofrece acceso directo a las guías e infografías, facilitando la planeación docente desde preescolar hasta educación media.

Características principales

• Secuenciación por rutas: Visualización estructurada de la progresión temática y prerrequisitos entre actividades.
• Explorador de guías: Consulta organizada de los documentos oficiales del currículo público colombiano.
• Galería de infografías: Vista dedicada (infografias.html) con material visual de apoyo para el aula.
• Interfaz web ligera: Desarrollado en HTML, CSS y JavaScript puro, listo para desplegarse directamente en GitHub Pages sin dependencias complejas.

Estructura del repositorio

• index.html — Página principal con el visor interactivo y navegación de rutas.
• infografias.html — Galería visual de infografías pedagógicas.
• app.js — Lógica de carga de datos, filtrado e interacción del visor.
• styles.css / dag-styles.css — Hojas de estilo de la interfaz y del diagrama de rutas.
• guias_mintic_oficial/ — Documentos y guías curriculares base.
• infografias/ — Recursos gráficos asociados a las unidades.
• salida_json/ — Datos estructurados en formato JSON que alimentan el visor.
• reporte_titulos/ — Inventario y trazabilidad de los títulos procesados.

Uso local

1. Clona este repositorio en tu equipo:
git clone https://github.com/SantosXPC/Ruta_PC_Colombia.git
2. Abre la carpeta del proyecto y ejecuta un servidor local sencillo (por ejemplo, con Python o la extensión Live Server en VS Code) para evitar bloqueos CORS al leer los archivos JSON:
python3 -m http.server 8000
3. Abre http://localhost:8000 en tu navegador.

Créditos y atribución

• Contenidos curriculares base: Colombia Programa · MinTIC & MEN (Licencia CC BY-NC 4.0).
• Idea de secuenciación por rutas: Inspirada en el proyecto MrL832/topic-sequencing.
• Curaduría, adaptación docente y visor web: Santos Martínez M.
• Desarrollo asistido por IA: Construido con el apoyo de Gemini.
