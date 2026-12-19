/**
 * Secuencia Curricular — Pensamiento Computacional (Colombia)
 *
 * Créditos y atribución:
 * - Contenidos curriculares base: Colombia Programa · MinTIC & MEN (CC BY-NC 4.0).
 * - Idea de secuenciación por rutas inspirada en: https://github.com/MrL832/topic-sequencing
 * - Curaduría, adaptación docente y visor web: Santos Martínez M.
 */

const ORDEN_GRADOS = [
  "Transición",
  "Grado 1°",
  "Grado 2°",
  "Grado 3°",
  "Grado 4°",
  "Grado 5°",
  "Grado 6°",
  "Grado 7°",
  "Grado 8°",
  "Grado 9°",
  "Grado 10°",
  "Grado 11°",
];

const ORDEN_EJES = [
  "Algoritmos, patrones, abstracción y descomposición",
  "Lógica, programación y depuración",
  "Prácticas de datos",
  "Computación física",
  "Modelación y simulación",
  "Inteligencia artificial",
  "Seguridad en el mundo digital",
  "Equidad en el acceso y la participación en el mundo digital",
  "Ética y confiabilidad de los datos y la información",
];

const CODIGOS_EJE = {
  APAD: "Algoritmos, patrones, abstracción y descomposición",
  LPD: "Lógica, programación y depuración",
  PD: "Prácticas de datos",
  CF: "Computación física",
  MS: "Modelación y simulación",
  IA: "Inteligencia artificial",
  SMD: "Seguridad en el mundo digital",
  EAP: "Equidad en el acceso y la participación en el mundo digital",
  EAPMD: "Equidad en el acceso y la participación en el mundo digital",
  ECDI: "Ética y confiabilidad de los datos y la información",
};

const NOMBRES_RUTAS_CORTAS = {
  ruta_1_logica_programacion: "Ruta 1 · Lógica y programación",
  ruta_2_computacion_fisica: "Ruta 2 · Computación física",
  ruta_3_practicas_datos: "Ruta 3 · Prácticas de datos",
  ruta_4_ia_etica_seguridad: "Ruta 4 · IA, ética y seguridad",
  ruta_5_modelacion_simulacion: "Ruta 5 · Modelación y simulación",
};

const NOTAS_PEDAGOGICAS_RUTAS = {
  ruta_1_logica_programacion: {
    titulo: "Ruta 1 — Lógica, programación y depuración",
    resumen:
      "Es el tronco principal (38 guías): funciona casi como el currículo maestro de pensamiento computacional y programación.",
    puntos: [
      "Progresión base sólida: parte de instrucciones y patrones en Transición–1°, pasa a ScratchJr/Scratch (2°–4°), luego a MakeCode/micro:bit (5°–9°) y cierra con Python (9°–11°).",
      "Detalle a tener en cuenta: al concentrar tantas guías, la 10.4 (Recolecta de datos: Phyphox) queda intercalada entre 10.2 (Listas en Python) y 10.5 (Funciones en Python), lo que corta visualmente la secuencia de Python.",
    ],
  },
  ruta_2_computacion_fisica: {
    titulo: "Ruta 2 — Computación física y robótica",
    resumen:
      "Muy coherente en MakeCode/micro:bit entre 5° y 9°, con un salto grande al inicio y un cambio de herramientas en el cierre.",
    puntos: [
      "Salto inicial (1.3 → 4.2): pasa de Bee-bot en 1° a sensores en 4°, un salto de edad amplio que refleja la ausencia de robótica en 2° y 3°.",
      "Tramo sólido (5.1 → 9.1): la escalera en MakeCode / micro:bit es continua y progresiva.",
      "Cierre mixto (10.4 → 11.4): 10.4 (Phyphox) está más enfocada en prácticas de datos con celular; 11.3 (Parqueaderos) salta a Python + Tinkercad y 11.4 vuelve a MakeCode.",
    ],
  },
  ruta_3_practicas_datos: {
    titulo: "Ruta 3 — Prácticas de datos y visualización",
    resumen:
      "Hasta 4.2 el hilo de datos es muy limpio; entre 5.2 y 8.3 entra un bloque fuerte de MakeCode/sensores antes de retomar datos puros en 9.2.",
    puntos: [
      "Tramo sólido (T.2 → 4.2): patrones y cantidades (T.2) → clasificación/tablas (1.4) → pictogramas y gráficos (2.3) → clasificación binaria (3.3) → sensores y registro de datos (4.2).",
      "Tramo mixto (5.2 → 8.3): 7.3 (Simulaciones azarosas) y 8.1–8.3 tienen mayor peso en programación y sensores que en datos, dejando algo aislada a 7.4 (Tiempo atmosférico y clima / Excel).",
      "Retorno a datos (9.2 → 11.2): en 9.2 (Datos en todas partes) retoma el eje principal hacia 10.1, 10.3, 10.4 y 11.2.",
      "Criterio docente clave: 7.2 → 7.3 → 7.4 funciona bien si en clase usas 7.3 para generar datos aleatorios y 7.4 para tabularlos en Excel. Además, 11.5 (PhET) actúa más como cierre de Modelación y simulación que de Datos.",
    ],
  },
  ruta_4_ia_etica_seguridad: {
    titulo: "Ruta 4 — Inteligencia artificial, ética y seguridad digital",
    resumen:
      "Es la ruta con la narrativa pedagógica más limpia y continua de todo el conjunto.",
    puntos: [
      "Ciudadanía y seguridad (1.5 → 4.5): progresión muy clara sobre uso seguro, pantallas, privacidad e imágenes falsas.",
      "Puente a IA (5.4 → 8.5): transición natural desde ciberseguridad (phishing) hacia máquinas que aprenden, sesgos, algoritmos de recomendación y asistentes virtuales.",
      "Cierre crítico (9.2 → 11.2): articula bien datos, visualización, ética, sesgos e IA generativa.",
    ],
  },
  ruta_5_modelacion_simulacion: {
    titulo: "Ruta 5 — Modelación y simulación",
    resumen:
      "Lógica muy sólida desde Grado 6° hasta 11°, con un énfasis técnico alto en 9.1.",
    puntos: [
      "Secuencia coherente: propagación de virus (6.2) → lógica booleana (6.4) → simulaciones azarosas (7.3) → PhET y Physics Tracker (8.4) → simuladores (9.3) → simulación matemática en Excel (10.1) → PhET (11.5).",
      "Ojo en 9.1 (Programación en la naturaleza): encaja bien si en aula se enfoca en modelar un fenómeno natural con sensores, aunque su etiqueta esté muy cargada de MakeCode/radio.",
    ],
  },
};

const state = {
  guias: [],
  guiasIntro: new Map(),
  extendidoMap: new Map(),
  mapaCurricular: new Map(),
  mapaOrden: [],
  indiceGrafos: {},
  grafosRutas: {},
  dagRutaActiva: null,
  coincidenciasMap: new WeakMap(),
  vista: "guias",
  filtrados: [],
  seleccionadoId: null,
  diagnosticoIntro: {
    intentosOk: [],
    rechazados: [],
    errores: [],
  },
};

const els = {
  controls: document.querySelector(".controls"),
  tabGuias: document.getElementById("tab-guias"),
  tabIntro: document.getElementById("tab-intro"),
  filtroTexto: document.getElementById("filtro-texto"),
  filtroGrado: document.getElementById("filtro-grado"),
  campoFiltroEje: document.getElementById("campo-filtro-eje"),
  filtroEje: document.getElementById("filtro-eje"),
  btnLimpiar: document.getElementById("btn-limpiar"),
  contador: document.getElementById("contador-resultados"),
  contadorIntro: document.getElementById("contador-intro"),
  estadoFuentes: document.getElementById("estado-fuentes"),
  lista: document.getElementById("lista-items"),
  detalle: document.getElementById("detalle-item"),
};

function normalizarCodigoGuia(g) {
  const raw =
    typeof g === "string"
      ? g.trim()
      : String(g?.guia_id || g?.codigo_progresion || g?.codigo || "").trim();
  if (!raw) return "";
  const m = raw.match(/^(T|\d{1,2})\.(\d+(?:\.E)?|E)$/i);
  if (m) return `${m[1].toUpperCase()}.${m[2].toUpperCase()}`;
  return raw;
}

function esGuiaEvaluacionProyectos(g) {
  if (!g || typeof g !== "object") return false;
  const cod = String(g.guia_id || g.codigo_progresion || g.codigo || "").trim();
  if (/\b\.?E\b/i.test(cod) || /\.E$/i.test(cod)) return true;
  const tipo = String(g.tipo_guia || g.categoria || "").toLowerCase();
  if (tipo.includes("evalua")) return true;
  const titulo = String(g.tema_progresion || g.titulo || g.guia || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  return (
    titulo.includes("evaluacion de proyecto") ||
    titulo.includes("evaluacion y proyectos")
  );
}

function obtenerMapaGuia(codigo) {
  const norm = normalizarCodigoGuia(codigo);
  if (!norm) return null;
  return state.mapaCurricular.get(norm) || null;
}

function obtenerExtendidoGuia(g) {
  const cod = normalizarCodigoGuia(g);
  if (!cod) return null;
  return state.extendidoMap.get(cod) || state.extendidoMap.get(cod.toLowerCase()) || null;
}

function fusionarGuiaConExtendido(g) {
  const ext = obtenerExtendidoGuia(g);
  if (!ext) return g;

  const saberesExt = Array.isArray(ext.saberes_previos_requeridos)
    ? ext.saberes_previos_requeridos
    : Array.isArray(ext.saberes_previos)
    ? ext.saberes_previos
    : null;

  const aprendizajesExt =
    Array.isArray(ext.aprendizajes) && ext.aprendizajes.length
      ? ext.aprendizajes
      : g.aprendizajes;

  const sesionesExt =
    Array.isArray(ext.secuencias_o_sesiones) && ext.secuencias_o_sesiones.length
      ? ext.secuencias_o_sesiones
      : Array.isArray(ext.sesiones)
      ? ext.sesiones
      : g.sesiones;

  return {
    ...g,
    titulo: g.titulo || ext.titulo || g.tema_progresion || g.guia,
    resumen_de_la_guia:
      (g.resumen_de_la_guia && String(g.resumen_de_la_guia).trim()) ||
      ext.resumen_de_la_guia ||
      "",
    saberes_previos_extendidos: saberesExt,
    aprendizajes: aprendizajesExt,
    sesiones_extendidas: Array.isArray(ext.secuencias_o_sesiones)
      ? ext.secuencias_o_sesiones
      : null,
    sesiones: sesionesExt,
    otros_datos_relevantes: Array.isArray(ext.otros_datos_relevantes)
      ? ext.otros_datos_relevantes
      : g.otros_datos_relevantes || null,
  };
}

function obtenerResumenGuiaPorCodigo(codigo) {
  const norm = normalizarCodigoGuia(codigo);
  if (!norm) return "";

  const guiaRef = state.guias.find((g) => normalizarCodigoGuia(g) === norm);
  const ext = state.extendidoMap.get(norm) || state.extendidoMap.get(norm.toLowerCase());

  const resumen =
    (guiaRef?.resumen_de_la_guia && String(guiaRef.resumen_de_la_guia).trim()) ||
    (ext?.resumen_de_la_guia && String(ext.resumen_de_la_guia).trim()) ||
    "";

  if (resumen) {
    return resumen.length > 165 ? `${resumen.slice(0, 162).trim()}…` : resumen;
  }

  const aprendizajes =
    Array.isArray(ext?.aprendizajes) && ext.aprendizajes.length
      ? ext.aprendizajes
      : Array.isArray(guiaRef?.aprendizajes)
      ? guiaRef.aprendizajes
      : [];
  if (aprendizajes.length) {
    const primero =
      typeof aprendizajes[0] === "string"
        ? aprendizajes[0]
        : aprendizajes[0]?.tema || aprendizajes[0]?.subtema_canonico || "";
    if (primero) return String(primero).trim();
  }

  return (guiaRef?.tema_progresion || guiaRef?.titulo || ext?.titulo || "").trim();
}

function idGuia(g) {
  return `${g.guia_id || g.codigo_progresion || ""}_${g.perfil || "Docente"}`;
}

function claveOrdenCodigo(codigo) {
  const partes = String(codigo || "").split(".");
  const grado = partes[0] === "T" ? 0 : parseInt(partes[0], 10);
  const num = partes[1] === "E" ? 999 : parseInt(partes[1], 10);
  return [Number.isNaN(grado) ? 99 : grado, Number.isNaN(num) ? 99 : num];
}

function compararGuias(a, b) {
  const [ga, na] = claveOrdenCodigo(a.guia_id || a.codigo_progresion);
  const [gb, nb] = claveOrdenCodigo(b.guia_id || b.codigo_progresion);
  if (ga !== gb) return ga - gb;
  if (na !== nb) return na - nb;
  return String(a.perfil || "").localeCompare(String(b.perfil || ""), "es");
}

function escaparHtml(valor) {
  return String(valor ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderTextoConNivelesHtml(texto) {
  const str = String(texto ?? "");
  const partes = str.split(/(\(N[012]\))/gi);
  return partes
    .map((parte) => {
      if (/^\(N[012]\)$/i.test(parte)) {
        return `<span class="nivel-tag">${escaparHtml(parte.toUpperCase())}</span>`;
      }
      return escaparHtml(parte);
    })
    .join("");
}

function renderSvgTextoConNiveles(texto, x, y, attrs = "") {
  const str = String(texto ?? "");
  const partes = str.split(/(\(N[012]\))/gi).filter(Boolean);
  const tspans = partes
    .map((parte) => {
      if (/^\(N[012]\)$/i.test(parte)) {
        return `<tspan class="svg-nivel-tag" font-size="9.5" font-weight="400" fill-opacity="0.78" letter-spacing="0.01em">${escaparHtml(parte.toUpperCase())}</tspan>`;
      }
      return `<tspan>${escaparHtml(parte)}</tspan>`;
    })
    .join("");
  return `<text x="${x}" y="${y}" ${attrs}>${tspans}</text>`;
}

function protegerIO(texto) {
  return String(texto || "").replace(/\bI\s*\/\s*O\b/gi, (m) =>
    m.replace(/\//g, "__IO_SLASH__")
  );
}

function restaurarIO(texto) {
  return String(texto || "").replace(/__IO_SLASH__/g, "/");
}

function separarLineasEtiqueta(texto) {
  return protegerIO(texto)
    .split("/")
    .map((s) => restaurarIO(s).replace(/:\s*$/, "").trim())
    .filter(Boolean);
}

function formatearParrafoEtiqueta(texto) {
  return separarLineasEtiqueta(texto).join(", ");
}

function normalizarNombreEje(valor) {
  if (!valor) return "";
  const limpio = String(valor).trim();
  const mayus = limpio.toUpperCase();
  if (CODIGOS_EJE[mayus]) return CODIGOS_EJE[mayus];
  return limpio;
}

function ejesDeGuia(guia) {
  const candidatos = [];

  const agregar = (item) => {
    if (!item) return;
    if (Array.isArray(item)) {
      item.forEach(agregar);
    } else if (typeof item === "string") {
      const limpioStr = item.trim();
      if (!limpioStr) return;
      const directo = normalizarNombreEje(limpioStr);
      if (ORDEN_EJES.includes(directo) || CODIGOS_EJE[limpioStr.toUpperCase()]) {
        candidatos.push(directo);
        return;
      }
      const partes = limpioStr.includes(" | ")
        ? limpioStr.split(" | ")
        : limpioStr.includes(";")
        ? limpioStr.split(";")
        : limpioStr.includes(",")
        ? limpioStr.split(",")
        : [limpioStr];
      for (const p of partes) {
        const subPartes =
          p.includes(" y ") &&
          !ORDEN_EJES.some((e) => e.toLowerCase().includes(p.trim().toLowerCase()))
            ? p.split(/\s+y\s+/i)
            : [p];
        for (const sp of subPartes) {
          const norm = normalizarNombreEje(sp);
          if (norm) candidatos.push(norm);
        }
      }
    } else if (typeof item === "object") {
      const posible =
        item.nombre ||
        item.eje ||
        item.eje_tematico ||
        item.titulo ||
        item.codigo ||
        item.codigo_eje ||
        "";
      const norm = normalizarNombreEje(posible);
      if (norm) candidatos.push(norm);
    }
  };

  agregar(guia.progresion_aprendizajes?.ejes_tematicos);
  agregar(guia.progresion_aprendizajes?.ejes);
  agregar(guia.ejes_tematicos);
  agregar(guia.ejes);
  agregar(guia.identificacion_de_los_aprendizajes);
  agregar(guia["identificacion_de-los_aprendizajes"]);

  return [...new Set(candidatos)];
}

function obtenerTextoCampo(guia, campoBase) {
  const modificado = guia[`${campoBase}_modificado`];
  return (modificado && modificado.trim()) || guia[campoBase] || "";
}

function actualizarVisibilidadEjes() {
  const esIntro = state.vista === "intro";
  els.campoFiltroEje.classList.toggle("is-hidden", esIntro);
  els.controls.classList.toggle("sin-eje", esIntro);
  if (esIntro) {
    els.filtroEje.value = "";
  }
}

function poblarFiltros() {
  const gradosSet = new Set(
    [
      ...state.guias.map((g) => g.grado),
      ...[...state.guiasIntro.values()].map((gi) => gi.grado),
    ].filter(Boolean)
  );

  const gradosOrdenados = [...gradosSet].sort((a, b) => {
    const ia = ORDEN_GRADOS.indexOf(a);
    const ib = ORDEN_GRADOS.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

  const prevGrado = els.filtroGrado.value;
  els.filtroGrado.innerHTML = '<option value="">Todos los grados</option>';
  for (const grado of gradosOrdenados) {
    const opt = document.createElement("option");
    opt.value = grado;
    opt.textContent = grado;
    els.filtroGrado.appendChild(opt);
  }
  els.filtroGrado.value = prevGrado;

  const ejesSet = new Set(state.guias.flatMap((g) => ejesDeGuia(g)));
  const ejesOrdenados = [...ejesSet].sort((a, b) => {
    const ia = ORDEN_EJES.indexOf(a);
    const ib = ORDEN_EJES.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.localeCompare(b, "es");
  });

  const prevEje = els.filtroEje.value;
  els.filtroEje.innerHTML = '<option value="">Todos los ejes</option>';
  for (const eje of ejesOrdenados) {
    const opt = document.createElement("option");
    opt.value = eje;
    opt.textContent = eje;
    els.filtroEje.appendChild(opt);
  }
  els.filtroEje.value = prevEje;

  els.contadorIntro.textContent = `${state.guiasIntro.size} Guías Introductorias`;
}

function aplicarFiltros() {
  actualizarVisibilidadEjes();

  const normalizarBusqueda = (texto) =>
    String(texto ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();

  const camposExcluidosContinuidad = new Set([
    "continuidad",
    "continuidad_guias",
    "guias_siguientes",
    "guia_siguiente",
    "progresion_siguiente",
    "siguientes_guias",
    "proximas_guias",
    "guias_vinculadas",
    "siguientes",
  ]);

  const recolectarHastaAprendizajes = (val, acc = [], claveActual = "") => {
    if (val === null || val === undefined) return acc;
    if (claveActual && camposExcluidosContinuidad.has(claveActual)) return acc;

    if (typeof val === "string" || typeof val === "number" || typeof val === "boolean") {
      acc.push(String(val));
      return acc;
    }
    if (Array.isArray(val)) {
      for (const elem of val) recolectarHastaAprendizajes(elem, acc, claveActual);
      return acc;
    }
    if (typeof val === "object") {
      for (const k of Object.keys(val)) {
        if (camposExcluidosContinuidad.has(k)) continue;
        if (k === "conexiones" || k === "siguientes") continue;
        recolectarHastaAprendizajes(val[k], acc, k);
        if (k === "aprendizajes") break;
      }
    }
    return acc;
  };

  const consulta = normalizarBusqueda(els.filtroTexto.value.trim());
  const terminos = consulta ? consulta.split(/\s+/).filter(Boolean) : [];
  const gradoSel = els.filtroGrado.value;
  const ejeSel = state.vista === "guias" ? els.filtroEje.value : "";

  const fuente =
    state.vista === "guias"
      ? state.guias
      : [...state.guiasIntro.values()].sort(compararGuias);

  state.filtrados = fuente.filter((item) => {
    if (gradoSel && item.grado !== gradoSel) return false;
    if (ejeSel && !ejesDeGuia(item).includes(ejeSel)) return false;
    if (terminos.length === 0) {
      state.coincidenciasMap.set(item, 0);
      return true;
    }

    const mapa = obtenerMapaGuia(item.guia_id || item.codigo_progresion);
    const camposAdaptados = [
      obtenerTextoCampo(item, "lo_que_debemos_saber"),
      obtenerTextoCampo(item, "si_se_requiere"),
      obtenerTextoCampo(item, "recomendacion"),
      ...(Array.isArray(item.saberes_previos_extendidos) ? item.saberes_previos_extendidos : []),
      ...(Array.isArray(item.otros_datos_relevantes) ? item.otros_datos_relevantes : []),
      ...(mapa
        ? [mapa.tema_concepto_real, mapa.paradigma_enfoque, mapa.tecnologia_herramienta]
        : []),
      ...ejesDeGuia(item),
    ];
    const bolsa = normalizarBusqueda(
      [...camposAdaptados, ...recolectarHastaAprendizajes(item)].join(" ")
    );

    const coincideTodo = terminos.every((termino) => bolsa.includes(termino));
    if (!coincideTodo) return false;

    let totalCoincidencias = 0;
    for (const termino of terminos) {
      const escapado = termino.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const matches = bolsa.match(new RegExp(escapado, "g"));
      totalCoincidencias += matches ? matches.length : 0;
    }
    state.coincidenciasMap.set(item, totalCoincidencias);
    return true;
  });

  const esGuias = state.vista === "guias";
  const etiqueta = esGuias ? "Guías de Aula" : "Guías Introductorias";
  els.contador.innerHTML = `<span class="results-summary"><span class="results-label">Resultados de los filtros</span><span class="results-count">${state.filtrados.length} de ${fuente.length} ${escaparHtml(etiqueta)}</span></span>`;
  els.contadorIntro.style.display = esGuias ? "none" : "inline-block";
  els.contadorIntro.textContent = `${state.guiasIntro.size} Guías Introductorias`;

  if (
    state.filtrados.length > 0 &&
    !state.filtrados.some((it) => idGuia(it) === state.seleccionadoId)
  ) {
    state.seleccionadoId = idGuia(state.filtrados[0]);
  } else if (state.filtrados.length === 0) {
    state.seleccionadoId = null;
  }

  renderLista();
  renderDetalle();
}

function renderLista() {
  if (state.filtrados.length === 0) {
    els.lista.innerHTML =
      '<li class="empty-state"><p>No hay guías que coincidan con el filtro actual.</p></li>';
    return;
  }

  els.lista.innerHTML = state.filtrados
    .map((item) => {
      const id = idGuia(item);
      const selected = id === state.seleccionadoId ? "is-selected" : "";
      const codigo = item.guia_id || item.codigo_progresion;
      const esIntro = state.vista === "intro" || item.tipo_guia === "introductoria";
      const titulo = esIntro
        ? item.titulo || `Guía introductoria — ${item.grado}`
        : item.tema_progresion || item.titulo || item.guia;
      const matches = state.coincidenciasMap.get(item) || 0;

      if (esIntro) {
        const cantInternas = (item.guias_vinculadas || []).length;
        return `
          <li>
            <button type="button" class="guide-item ${selected}" data-id="${escaparHtml(id)}">
              <div class="guide-item-top">
                <span class="guide-code-group">
                  <span class="code-pill code-pill-intro">${escaparHtml(codigo)}</span>
                  ${matches > 0 ? `<span class="match-badge">${matches} ${matches === 1 ? "resultado" : "resultados"}</span>` : ""}
                </span>
                <span class="profile-tag">${escaparHtml(item.perfil || "Docente")}</span>
              </div>
              <p class="guide-item-title">${renderTextoConNivelesHtml(titulo)}</p>
              <div class="guide-item-meta">${escaparHtml(item.grado)} · ${cantInternas} guías internas</div>
            </button>
          </li>
        `;
      }

      const ejes = ejesDeGuia(item);
      const resumenEjes =
        ejes.length > 2 ? `${ejes.slice(0, 2).join(" · ")} (+${ejes.length - 2})` : ejes.join(" · ");
      return `
        <li>
          <button type="button" class="guide-item ${selected}" data-id="${escaparHtml(id)}">
            <div class="guide-item-top">
              <span class="guide-code-group">
                <span class="code-pill">${escaparHtml(codigo)}</span>
                ${matches > 0 ? `<span class="match-badge">${matches} ${matches === 1 ? "resultado" : "resultados"}</span>` : ""}
              </span>
              <span class="profile-tag">${escaparHtml(item.perfil || "Docente")}</span>
            </div>
            <p class="guide-item-title">${renderTextoConNivelesHtml(titulo)}</p>
            <div class="guide-item-meta">${escaparHtml(item.grado)}${resumenEjes ? " · " + escaparHtml(resumenEjes) : ""}</div>
          </button>
        </li>
      `;
    })
    .join("");
}

function renderBarraSesion(estructura) {
  if (!estructura || !estructura.length) return "";
  const clases = ["bar-inicio", "bar-desarrollo", "bar-cierre"];
  const barra = estructura
    .map(
      (m, i) =>
        `<div class="bar-seg ${clases[i % 3]}" style="width:${m.porcentaje_tiempo}%" title="${escaparHtml(m.momento)}: ${m.porcentaje_tiempo}%">${escaparHtml(m.momento)} ${m.porcentaje_tiempo}%</div>`
    )
    .join("");
  const leyenda = estructura
    .map(
      (m) =>
        `<li><strong>${escaparHtml(m.momento)} (${m.porcentaje_tiempo}%):</strong> ${renderTextoConNivelesHtml(m.etiqueta)}</li>`
    )
    .join("");
  return `<div class="bar-wrap">${barra}</div><ul class="clean-list">${leyenda}</ul>`;
}

function codigoIntroDesdeGrado(grado) {
  if (!grado) return "";
  if (/transici/i.test(grado)) return "T.0";
  const m = String(grado).match(/\b(1[01]|[1-9])\b/);
  return m ? `${m[1]}.0` : "";
}

function fusionarIntroConExtendido(gi) {
  const cod = normalizarCodigoGuia(gi) || codigoIntroDesdeGrado(gi?.grado);
  const ext =
    (cod && (state.extendidoMap.get(cod) || state.extendidoMap.get(cod.toLowerCase()))) ||
    null;
  if (!ext) return gi;

  const sesionesExt =
    Array.isArray(ext.secuencias_o_sesiones) && ext.secuencias_o_sesiones.length
      ? ext.secuencias_o_sesiones
      : null;

  return {
    ...gi,
    titulo: ext.titulo || gi.titulo,
    resumen_de_la_guia: ext.resumen_de_la_guia || gi.resumen_de_la_guia || "",
    saberes_previos_requeridos: Array.isArray(ext.saberes_previos_requeridos)
      ? ext.saberes_previos_requeridos
      : gi.saberes_previos_requeridos || [],
    aprendizajes_extendidos: Array.isArray(ext.aprendizajes) ? ext.aprendizajes : [],
    secuencias_o_sesiones: sesionesExt || gi.secuencias_o_sesiones || [],
    otros_datos_relevantes: Array.isArray(ext.otros_datos_relevantes)
      ? ext.otros_datos_relevantes
      : gi.otros_datos_relevantes || [],
  };
}

function resolverUrlDescargaGuia(g) {
  if (!g || typeof g !== "object") return "";
  const directa =
    g.url_pdf ||
    g.pdf_url ||
    g.url_descarga ||
    g.enlace_descarga ||
    g.archivo_url ||
    g.url ||
    "";
  if (directa) return encodeURI(String(directa).trim());

  const archivo = g.archivo_pdf || g.archivo_recurso || g.archivo || "";
  if (archivo) {
    const s = String(archivo).trim();
    if (/^(https?:\/\/|\/|\.\.?\/)/i.test(s)) return encodeURI(s);
    return encodeURI(`guias_mintic_oficial/${s}`);
  }

  const cod = normalizarCodigoGuia(g) || codigoIntroDesdeGrado(g.grado);
  if (cod) {
    return encodeURI(`guias_mintic_oficial/${cod}.pdf`);
  }
  return "";
}

function renderDetalleIntroductoria(giRaw) {
  const gi = fusionarIntroConExtendido(giRaw);
  const cfg = gi.configuracion_curso || {};
  const apoyos = gi.apoyos_aula || {};
  const roles = apoyos.roles_equipo_sugeridos || {};
  const anexos = gi.evaluacion_y_anexos?.anexos_disponibles || [];
  const guiasInternas = gi.guias_vinculadas || [];
  const saberesIntro = Array.isArray(gi.saberes_previos_requeridos)
    ? gi.saberes_previos_requeridos
    : [];
  const aprendizajesIntro = Array.isArray(gi.aprendizajes_extendidos)
    ? gi.aprendizajes_extendidos
    : [];
  const sesionesIntro = Array.isArray(gi.secuencias_o_sesiones)
    ? gi.secuencias_o_sesiones
    : [];
  const otrosIntro = Array.isArray(gi.otros_datos_relevantes)
    ? gi.otros_datos_relevantes
    : [];

  const urlDescargaIntro = resolverUrlDescargaGuia(gi);
  const descargaIntroHtml = urlDescargaIntro
    ? `<a class="btn-download-guide" href="${escaparHtml(urlDescargaIntro)}" target="_blank" rel="noopener noreferrer">Descargar guía ↗</a>`
    : `<span class="btn-download-guide is-disabled" title="Sin enlace de descarga en el JSON">Descargar guía ↗</span>`;

  return `
    <div class="detail-header">
      <div class="detail-header-top">
        <div class="meta-row">
          <span class="code-pill code-pill-intro code-pill-lg">${escaparHtml(gi.guia_id)}</span>
          <span>${escaparHtml(gi.grado)}</span>
          <span>·</span>
          <span>Guía Introductoria</span>
          <span>·</span>
          <span>${escaparHtml(gi.perfil || "Docente")}</span>
          ${gi.isbn ? `<span>· ISBN ${escaparHtml(gi.isbn)}</span>` : ""}
          ${gi.licencia ? `<span>· ${escaparHtml(gi.licencia)}</span>` : ""}
        </div>
        ${descargaIntroHtml}
      </div>
      <h2>${renderTextoConNivelesHtml(gi.titulo || `Guía introductoria — ${gi.grado}`)}</h2>
    </div>

    <div class="block">
      <div class="kpi-grid">
        <div class="kpi-card">
          <span>Clases estimadas / año</span>
          <strong>${escaparHtml(cfg.clases_estimadas_anio ?? "—")}</strong>
        </div>
        <div class="kpi-card">
          <span>Duración sesión (horas)</span>
          <strong>${cfg.duracion_sesion_horas ? `${cfg.duracion_sesion_horas.min}–${cfg.duracion_sesion_horas.max} h` : "—"}</strong>
        </div>
        <div class="kpi-card">
          <span>Enfoque pedagógico</span>
          <strong>${escaparHtml(cfg.enfoque_pedagogico || "—")}</strong>
        </div>
      </div>
    </div>

    ${gi.resumen_de_la_guia ? `<div class="block"><h3>Resumen de la guía</h3><p>${renderTextoConNivelesHtml(gi.resumen_de_la_guia)}</p></div>` : ""}
    ${saberesIntro.length ? `<div class="block"><h3>Saberes previos requeridos</h3><ul class="clean-list">${saberesIntro.map((s) => `<li>${renderTextoConNivelesHtml(s)}</li>`).join("")}</ul></div>` : ""}
    ${aprendizajesIntro.length ? `<div class="block"><h3>Aprendizajes clave del grado</h3><ul class="clean-list">${aprendizajesIntro.map((a) => `<li>${renderTextoConNivelesHtml(a)}</li>`).join("")}</ul></div>` : ""}
    ${
      sesionesIntro.length
        ? `<div class="block"><h3>Secuencias o sesiones (${sesionesIntro.length})</h3>${sesionesIntro
            .map((s, idx) => {
              const tituloSes = s.numero || s.sesion || s.titulo || `Sesión ${idx + 1}`;
              const metaPartes = [
                s.modalidad ? `Modalidad: ${s.modalidad}` : "",
                s.enfoque ? `Enfoque: ${s.enfoque}` : "",
              ].filter(Boolean);
              const cuerpoSes = s.desarrollo || s.resumen || s.descripcion || "";
              return `
          <article class="session-card">
            <h4>${renderTextoConNivelesHtml(tituloSes)}</h4>
            ${metaPartes.length ? `<div class="meta-row" style="margin-bottom:6px">${metaPartes.map((m) => `<span class="chip">${escaparHtml(m)}</span>`).join("")}</div>` : ""}
            ${cuerpoSes ? `<p>${renderTextoConNivelesHtml(cuerpoSes)}</p>` : ""}
          </article>`;
            })
            .join("")}</div>`
        : ""
    }
    ${
      guiasInternas.length
        ? `<div class="block"><h3>Guías internas del grado (${guiasInternas.length})</h3>${guiasInternas
            .map(
              (v) => `
          <article class="session-card">
            <div class="meta-row" style="margin-bottom:4px">
              <button type="button" class="chip chip-link" data-jump-guide="${escaparHtml(v.guia_id)}">${escaparHtml(v.guia_id)}</button>
              ${v.sesiones ? `<span>${escaparHtml(v.sesiones)} sesiones</span>` : ""}
            </div>
            <h4>${renderTextoConNivelesHtml(v.titulo_guia_0)}</h4>
            <p>${renderTextoConNivelesHtml(v.resumen || "")}</p>
          </article>`
            )
            .join("")}</div>`
        : '<div class="block"><h3>Guías internas del grado</h3><p>Sin guías internas registradas en este documento.</p></div>'
    }
    ${(cfg.estructura_sesion_estandar || []).length ? `<div class="block"><h3>Estructura estándar de la sesión</h3>${renderBarraSesion(cfg.estructura_sesion_estandar)}</div>` : ""}
    ${
      (cfg.modalidades_uso || []).length
        ? `<div class="block"><h3>Modalidades de uso</h3><div class="conn-grid">${cfg.modalidades_uso
            .map(
              (m) =>
                `<div class="conn-box"><h4>Modalidad ${escaparHtml(m.id)}</h4><p>${renderTextoConNivelesHtml(m.descripcion)}</p></div>`
            )
            .join("")}</div></div>`
        : ""
    }
    <div class="block">
      <h3>Apoyos de aula y diferenciación</h3>
      <div class="conn-grid">
        <div class="conn-box">
          <h4>Roles sugeridos (Opción 1)</h4>
          <ul class="clean-list">${(roles.opcion_1 || []).map((r) => `<li><strong>${escaparHtml(r.rol)}:</strong> ${renderTextoConNivelesHtml(r.funcion)}</li>`).join("")}</ul>
        </div>
        <div class="conn-box">
          <h4>Programación en pares (Opción 2)</h4>
          <ul class="clean-list">${(roles.opcion_2_programacion_pares || []).map((r) => `<li><strong>${escaparHtml(r.rol)}:</strong> ${renderTextoConNivelesHtml(r.funcion)}</li>`).join("")}</ul>
        </div>
      </div>
      ${apoyos.estrategia_diferenciacion?.metodo ? `<div class="callout-teal" style="margin-top:12px"><strong>Diferenciación (${escaparHtml(apoyos.estrategia_diferenciacion.metodo)}):</strong> ${renderTextoConNivelesHtml(apoyos.estrategia_diferenciacion.descripcion)}</div>` : ""}
      ${(apoyos.cierre_brechas_genero || []).length ? `<div style="margin-top:12px"><strong>Estrategias para cierre de brechas de género:</strong><ul class="clean-list">${apoyos.cierre_brechas_genero.map((it) => `<li>${renderTextoConNivelesHtml(it)}</li>`).join("")}</ul></div>` : ""}
    </div>
    ${otrosIntro.length ? `<div class="block section-card section-card--secondary"><h3>Otros datos relevantes</h3><ul class="clean-list">${otrosIntro.map((o) => `<li>${renderTextoConNivelesHtml(o)}</li>`).join("")}</ul></div>` : ""}
    ${anexos.length ? `<div class="block"><h3>Anexos disponibles</h3><ul class="clean-list">${anexos.map((a) => `<li><strong>${escaparHtml(a.codigo)}:</strong> ${renderTextoConNivelesHtml(a.nombre)}</li>`).join("")}</ul></div>` : ""}
  `;
}

function formatearValorLibre(val) {
  if (val === null || val === undefined) return "";
  if (typeof val === "string" || typeof val === "number" || typeof val === "boolean") {
    return renderTextoConNivelesHtml(String(val));
  }
  if (Array.isArray(val)) {
    const items = val.map((x) => formatearValorLibre(x)).filter(Boolean);
    return items.length ? `<ul class="clean-list">${items.map((it) => `<li>${it}</li>`).join("")}</ul>` : "";
  }
  if (typeof val === "object") {
    const filas = Object.entries(val)
      .map(([k, v]) => {
        const sub = formatearValorLibre(v);
        if (!sub) return "";
        return `<li><strong>${escaparHtml(k.replace(/_/g, " "))}:</strong> ${sub}</li>`;
      })
      .filter(Boolean);
    return filas.length ? `<ul class="clean-list">${filas.join("")}</ul>` : "";
  }
  return "";
}

function extraerSaberesPrevios(g) {
  if (Array.isArray(g.saberes_previos_extendidos) && g.saberes_previos_extendidos.length) {
    return g.saberes_previos_extendidos;
  }
  const candidatos = [
    g.saberes_previos_requeridos,
    g.saberes_previos,
    g.conocimientos_previos,
    g.prerequisitos,
    g.prerrequisitos,
  ];
  const lista = [];
  for (const c of candidatos) {
    if (!c) continue;
    if (Array.isArray(c)) {
      for (const item of c) {
        if (typeof item === "string") lista.push(item);
        else if (item && typeof item === "object") {
          lista.push(
            item.descripcion || item.texto || item.tema || item.nombre || JSON.stringify(item)
          );
        }
      }
    } else if (typeof c === "string") {
      lista.push(...c.split(/\n+|;+/).map((s) => s.trim()).filter(Boolean));
    }
  }
  return lista;
}

function normalizarNodoDependencia(item, direccion = "") {
  if (!item) return null;
  if (typeof item === "string") {
    const texto = item.trim();
    if (!texto) return null;
    const matchCod = texto.match(/\b(T|\d{1,2})\.\d+\b/i);
    return {
      guia_id: matchCod ? matchCod[0].toUpperCase() : "",
      grado: "",
      titulo: texto,
      relacion: direccion,
      eje: "",
      detalle: "",
    };
  }
  if (typeof item === "object") {
    const codigo = normalizarCodigoGuia(item) || String(item.codigo || item.id || "").trim();
    const titulo = String(
      item.titulo ||
        item.titulo_guia ||
        item.tema_destino ||
        item.tema_origen ||
        item.tema ||
        item.nombre ||
        item.descripcion ||
        ""
    ).trim();
    const relacion = String(
      item.tipo_relacion ||
        item.relacion ||
        item.dependencia ||
        item.subtema_canonico ||
        direccion
    ).trim();
    const eje = normalizarNombreEje(item.eje || item.eje_tematico || item.area || "");
    const detalle = String(item.nota || item.justificacion || item.criterio || "").trim();
    if (!codigo && !titulo && !relacion && !detalle) return null;
    return {
      guia_id: codigo,
      grado: String(item.grado || "").trim(),
      titulo: titulo || codigo || "Dependencia registrada",
      relacion,
      eje,
      detalle,
    };
  }
  return null;
}

function extraerContinuidad(g) {
  const anteriores = [];
  const siguientes = [];
  const fuentes = [g.continuidad_guias, g.continuidad, g.mapa_dependencias, g.dependencias];

  for (const f of fuentes) {
    if (!f) continue;
    if (Array.isArray(f)) {
      for (const it of f) {
        if (it?.niveles_de_conexiones) {
          for (const a of it.niveles_de_conexiones.anteriores || []) {
            const norm = normalizarNodoDependencia(a, "Prerrequisito / anterior");
            if (norm) anteriores.push(norm);
          }
          for (const s of it.niveles_de_conexiones.siguientes || []) {
            const norm = normalizarNodoDependencia(s, "Continuidad / siguiente");
            if (norm) siguientes.push(norm);
          }
        } else {
          const norm = normalizarNodoDependencia(it, "Dependencia");
          if (norm) anteriores.push(norm);
        }
      }
    } else if (typeof f === "object") {
      for (const a of f.anteriores || f.prerrequisitos || f.prerequisitos || []) {
        const norm = normalizarNodoDependencia(a, "Prerrequisito / anterior");
        if (norm) anteriores.push(norm);
      }
      for (const s of f.siguientes || f.derivadas || f.continuaciones || []) {
        const norm = normalizarNodoDependencia(s, "Continuidad / siguiente");
        if (norm) siguientes.push(norm);
      }
    }
  }

  if (Array.isArray(g.conexiones)) {
    for (const c of g.conexiones) {
      const nc = c?.niveles_de_conexiones || c;
      for (const a of nc?.anteriores || []) {
        const norm = normalizarNodoDependencia(a, "Conexión previa");
        if (norm) anteriores.push(norm);
      }
      for (const s of nc?.siguientes || []) {
        const norm = normalizarNodoDependencia(s, "Conexión siguiente");
        if (norm) siguientes.push(norm);
      }
    }
  }

  return { anteriores, siguientes };
}

function derivarVecinosDesdeMapa(codigo) {
  const idx = state.mapaOrden.findIndex((m) => m.codigo === codigo);
  if (idx === -1) return { anteriores: [], siguientes: [] };

  const actual = state.mapaOrden[idx];
  const anteriores = [];
  const siguientes = [];

  if (idx > 0) {
    const prev = state.mapaOrden[idx - 1];
    anteriores.push({ codigo: prev.codigo, relacion: "Secuencia previa" });
  }
  if (idx < state.mapaOrden.length - 1) {
    const next = state.mapaOrden[idx + 1];
    siguientes.push({ codigo: next.codigo, relacion: "Secuencia siguiente" });
  }

  const tokensActual = `${actual.paradigma_enfoque || ""} ${actual.tecnologia_herramienta || ""}`.toLowerCase();
  const familias = ["scratchjr", "scratch", "makecode", "micro:bit", "python", "tinkercad", "ia"];
  const famActual = familias.filter((t) => tokensActual.includes(t));

  if (famActual.length) {
    for (let i = idx - 1; i >= 0 && anteriores.length < 3; i--) {
      const cand = state.mapaOrden[i];
      const txt = `${cand.paradigma_enfoque || ""} ${cand.tecnologia_herramienta || ""}`.toLowerCase();
      if (famActual.some((t) => txt.includes(t)) && !anteriores.some((a) => a.codigo === cand.codigo)) {
        anteriores.push({ codigo: cand.codigo, relacion: "Puente de tecnología/paradigma" });
      }
    }
    for (let i = idx + 1; i < state.mapaOrden.length && siguientes.length < 3; i++) {
      const cand = state.mapaOrden[i];
      const txt = `${cand.paradigma_enfoque || ""} ${cand.tecnologia_herramienta || ""}`.toLowerCase();
      if (famActual.some((t) => txt.includes(t)) && !siguientes.some((s) => s.codigo === cand.codigo)) {
        siguientes.push({ codigo: cand.codigo, relacion: "Puente de tecnología/paradigma" });
      }
    }
  }

  return { anteriores, siguientes };
}

function extraerEtiquetaGrafo(codigo, ref = null, fallback = "") {
  const mapa = obtenerMapaGuia(codigo);
  if (mapa?.tema_concepto_real) return String(mapa.tema_concepto_real).trim();

  const src = ref || {};
  const directo = [src.tema_concepto_real, src.tema_progresion, src.subtema_canonico]
    .map((v) => (Array.isArray(v) ? v.join(" · ") : String(v || "").trim()))
    .find(Boolean);

  return directo || String(fallback || codigo || "Ruta").trim();
}

function envolverTextoSvg(texto, maxChars = 34, maxLineas = 3) {
  const palabras = formatearParrafoEtiqueta(texto).split(/\s+/).filter(Boolean);
  if (!palabras.length) return [];
  const lineas = [];
  let actual = "";

  for (const p of palabras) {
    const candidata = actual ? `${actual} ${p}` : p;
    if (candidata.length <= maxChars) {
      actual = candidata;
    } else {
      if (actual) lineas.push(actual);
      actual = p.length > maxChars ? `${p.slice(0, maxChars - 1)}…` : p;
      if (lineas.length === maxLineas) break;
    }
  }
  if (actual && lineas.length < maxLineas) lineas.push(actual);
  if (lineas.length === maxLineas && palabras.join(" ").length > lineas.join(" ").length) {
    lineas[maxLineas - 1] = `${lineas[maxLineas - 1].replace(/…$/, "").slice(0, maxChars - 1)}…`;
  }
  return lineas;
}

function construirVecinosDAG(guiaActual, profundidad = 1) {
  const codigoActual = normalizarCodigoGuia(guiaActual);
  const porCodigo = new Map();
  for (const g of state.guias) {
    const cod = normalizarCodigoGuia(g);
    if (cod && !porCodigo.has(cod)) porCodigo.set(cod, g);
  }

  const explicita = extraerContinuidad(guiaActual);
  const derivada = derivarVecinosDesdeMapa(codigoActual);
  const anteriores = explicita.anteriores.length ? explicita.anteriores : derivada.anteriores;
  const siguientes = explicita.siguientes.length ? explicita.siguientes : derivada.siguientes;

  const nodos = new Map();
  const aristas = [];
  const vistasAristas = new Set();

  const asegurarNodo = (cod, fallback = {}) => {
    const norm = normalizarCodigoGuia(cod) || String(cod || "").trim();
    if (!norm) return null;
    if (!nodos.has(norm)) {
      const ref = porCodigo.get(norm);
      const mapa = obtenerMapaGuia(norm);
      nodos.set(norm, {
        id: norm,
        grado: mapa?.grado
          ? `Grado ${mapa.grado}`.replace("Grado Transición", "Transición")
          : ref?.grado || fallback.grado || "",
        paradigma: mapa?.paradigma_enfoque || "",
        tecnologia: mapa?.tecnologia_herramienta || "",
        tema: extraerEtiquetaGrafo(norm, ref, fallback.titulo),
        existe: Boolean(ref),
      });
    }
    return nodos.get(norm);
  };

  const agregarArista = (origen, destino, relacion, direccion) => {
    const o = normalizarCodigoGuia(origen);
    const d = normalizarCodigoGuia(destino);
    if (!o || !d || o === d) return;
    const key = `${o}->${d}:${direccion}`;
    if (vistasAristas.has(key)) return;
    vistasAristas.add(key);
    aristas.push({
      id: key,
      from: o,
      to: d,
      relacion: relacion || (direccion === "in" ? "Prerrequisito" : "Continuidad"),
      direccion,
    });
  };

  asegurarNodo(codigoActual, {
    grado: guiaActual.grado,
    titulo: guiaActual.tema_progresion || guiaActual.titulo || guiaActual.guia,
  });

  for (const a of anteriores) {
    const cod = normalizarCodigoGuia(a.guia_id || a.codigo || a.titulo);
    if (cod) {
      asegurarNodo(cod, a);
      agregarArista(cod, codigoActual, a.relacion || "Prerrequisito / anterior", "in");
    }
  }

  for (const s of siguientes) {
    const cod = normalizarCodigoGuia(s.guia_id || s.codigo || s.titulo);
    if (cod) {
      asegurarNodo(cod, s);
      agregarArista(codigoActual, cod, s.relacion || "Continuidad / siguiente", "out");
    }
  }

  if (profundidad >= 2) {
    for (const edge of [...aristas]) {
      const vecinoCod = edge.direccion === "in" ? edge.from : edge.to;
      const refGuia = porCodigo.get(vecinoCod);
      const relExp = refGuia ? extraerContinuidad(refGuia) : { anteriores: [], siguientes: [] };
      const relDer = derivarVecinosDesdeMapa(vecinoCod);

      if (edge.direccion === "in") {
        for (const a2 of (relExp.anteriores.length ? relExp.anteriores : relDer.anteriores).slice(0, 2)) {
          const c2 = normalizarCodigoGuia(a2.guia_id || a2.codigo || a2.titulo);
          if (c2 && c2 !== codigoActual) {
            asegurarNodo(c2, a2);
            agregarArista(c2, vecinoCod, a2.relacion || "Prerrequisito (2° salto)", "in");
          }
        }
      } else {
        for (const s2 of (relExp.siguientes.length ? relExp.siguientes : relDer.siguientes).slice(0, 2)) {
          const c2 = normalizarCodigoGuia(s2.guia_id || s2.codigo || s2.titulo);
          if (c2 && c2 !== codigoActual) {
            asegurarNodo(vecinoCod, s2);
            agregarArista(vecinoCod, c2, s2.relacion || "Continuidad (2° salto)", "out");
          }
        }
      }
    }
  }

  return { centro: codigoActual, nodos: [...nodos.values()], aristas };
}

function obtenerRutasDeGuiaEnGrafos(codigo) {
  const raw = String(codigo || "").trim();
  const norm = normalizarCodigoGuia(raw) || raw;
  const encontrados = new Set();

  const buckets = [
    state.indiceGrafos?.[raw],
    state.indiceGrafos?.[norm],
    state.indiceGrafos?.guias?.[raw],
    state.indiceGrafos?.guias?.[norm],
  ];

  for (const lista of buckets) {
    if (!Array.isArray(lista)) continue;
    for (const rid of lista) {
      if (state.grafosRutas[rid]) encontrados.add(rid);
    }
  }

  for (const [rid, rutaData] of Object.entries(state.grafosRutas || {})) {
    const nodos = Array.isArray(rutaData?.nodos) ? rutaData.nodos : [];
    const match = nodos.some((n) => {
      const idNodo = String(n?.id || "").trim();
      const normNodo = normalizarCodigoGuia(idNodo) || idNodo;
      return (raw && idNodo === raw) || (norm && normNodo === norm);
    });
    if (match) encontrados.add(rid);
  }

  return [...encontrados];
}

function renderEvaluacionProyectosBloque(g) {
  const codigo = g.guia_id || g.codigo_progresion || "";
  const extraObj =
    (g.evaluacion_proyecto && typeof g.evaluacion_proyecto === "object" && g.evaluacion_proyecto) ||
    (g.evaluacion && typeof g.evaluacion === "object" && g.evaluacion) ||
    {};

  const queEvaluar =
    extraObj.que_evaluar ||
    g.que_evaluar ||
    g.criterios_evaluacion ||
    (Array.isArray(g.aprendizajes) && g.aprendizajes.length ? g.aprendizajes : null) ||
    g.resumen_de_la_guia ||
    "Criterios de logro del proyecto, comprensión de conceptos aplicados, funcionalidad del producto y trabajo colaborativo.";

  const comoEvaluar =
    extraObj.como_evaluar ||
    g.como_evaluar ||
    g.instrumentos_evaluacion ||
    obtenerTextoCampo(g, "recomendacion") ||
    "Evaluación formativa continua mediante rúbrica por criterios, demostración/sustentación del proyecto, coevaluación entre pares y autoevaluación.";

  const recursosEvaluacion =
    extraObj.recursos ||
    extraObj.recursos_evaluacion ||
    g.recursos_evaluacion ||
    g.anexos ||
    g.otros_datos_relevantes ||
    "Rúbrica de evaluación del proyecto, lista de chequeo de entregables, bitácora o diario de diseño y pauta de retroalimentación.";

  const renderItem = (val) => {
    if (Array.isArray(val)) {
      const items = val
        .map((x) => (typeof x === "string" ? x : x?.tema || x?.descripcion || x?.titulo || ""))
        .filter(Boolean);
      if (items.length) {
        return `<ul class="clean-list">${items.map((it) => `<li>${renderTextoConNivelesHtml(it)}</li>`).join("")}</ul>`;
      }
    }
    return `<p>${renderTextoConNivelesHtml(String(val))}</p>`;
  };

  return `
    <section class="section-card eval-project-card" aria-label="Evaluación de proyectos">
      <h3>Evaluación de proyectos (${escaparHtml(codigo || "Guía")})</h3>
      <div class="conn-grid">
        <div class="conn-box">
          <h4>Qué se debe evaluar</h4>
          ${renderItem(queEvaluar)}
        </div>
        <div class="conn-box">
          <h4>Cómo se debe evaluar</h4>
          ${renderItem(comoEvaluar)}
        </div>
      </div>
      <div class="conn-box" style="margin-top:12px">
        <h4>Recursos de evaluación</h4>
        ${renderItem(recursosEvaluacion)}
      </div>
    </section>
  `;
}

function renderSubgrafoDAG(guiaActual, rutaForzada = null) {
  if (esGuiaEvaluacionProyectos(guiaActual)) {
    return renderEvaluacionProyectosBloque(guiaActual);
  }

  const rawCod =
    guiaActual?.guia_id || guiaActual?.codigo_progresion || guiaActual?.codigo || "";
  const codigo = normalizarCodigoGuia(rawCod) || String(rawCod).trim();

  const rutasDeGuia = obtenerRutasDeGuiaEnGrafos(codigo);
  let rutaActiva = rutasDeGuia.includes(rutaForzada)
    ? rutaForzada
    : rutasDeGuia.includes(state.dagRutaActiva)
    ? state.dagRutaActiva
    : rutasDeGuia[0] || null;

  let rutaData = rutaActiva ? state.grafosRutas[rutaActiva] : null;
  let dag = rutaData ? construirVecinosDesdeRuta(rutaData, codigo, 1) : { nodos: [], aristas: [] };

  if (!dag.nodos.length && rutasDeGuia.length > 1) {
    for (const rid of rutasDeGuia) {
      const candidateData = state.grafosRutas[rid];
      const candidateDag = candidateData ? construirVecinosDesdeRuta(candidateData, codigo, 1) : null;
      if (candidateDag?.nodos?.length) {
        rutaActiva = rid;
        rutaData = candidateData;
        dag = candidateDag;
        break;
      }
    }
  }

  state.dagRutaActiva = rutaActiva;

  if (!dag.nodos.length) {
    dag = construirVecinosDAG(guiaActual, 1);
  }

  const inEdges = dag.aristas.filter((e) => e.direccion === "in");
  const outEdges = dag.aristas.filter((e) => e.direccion === "out");
  const byId = new Map(dag.nodos.map((n) => [n.id, n]));

  if (!byId.has(codigo)) {
    byId.set(codigo, {
      id: codigo,
      grado: guiaActual?.grado || "",
      titulo: guiaActual?.tema_progresion || guiaActual?.titulo || codigo,
      etiqueta_grafo: "",
      lineas_etiqueta: [],
    });
  }

  const inIds = [...new Set(inEdges.map((e) => e.from))];
  const outIds = [...new Set(outEdges.map((e) => e.to))];

  const colW = 265;
  const gapX = 105;
  const nodeH = 136;
  const gapY = 24;
  const rows = Math.max(1, inIds.length, outIds.length);
  const height = Math.max(220, rows * (nodeH + gapY) + 36);
  const width = 16 + colW + gapX + colW + gapX + colW + 16;

  const xLeft = 16;
  const xCenter = xLeft + colW + gapX;
  const xRight = xCenter + colW + gapX;

  const pos = new Map();
  inIds.forEach((id, i) => {
    const total = inIds.length * (nodeH + gapY) - gapY;
    pos.set(id, { x: xLeft, y: (height - total) / 2 + i * (nodeH + gapY), role: "in" });
  });
  pos.set(codigo, { x: xCenter, y: (height - nodeH) / 2, role: "center" });
  outIds.forEach((id, i) => {
    const total = outIds.length * (nodeH + gapY) - gapY;
    pos.set(id, { x: xRight, y: (height - total) / 2 + i * (nodeH + gapY), role: "out" });
  });

  const topicoRutaActiva =
    rutaData?.titulo || (rutaActiva ? NOMBRES_RUTAS_CORTAS[rutaActiva] : "") || "";

  const resolverLineasNodo = (id, isCenter) => {
    const n = byId.get(id) || { id, grado: "", titulo: id, etiqueta_grafo: "", lineas_etiqueta: [] };
    const mapa = obtenerMapaGuia(id);

    const etiquetaBase = isCenter
      ? n.etiqueta_grafo ||
        (Array.isArray(n.lineas_etiqueta) && n.lineas_etiqueta.join(" ")) ||
        n.titulo ||
        mapa?.tema_concepto_real ||
        id
      : mapa?.tema_concepto_real ||
        n.etiqueta_grafo ||
        (Array.isArray(n.lineas_etiqueta) && n.lineas_etiqueta.join(" ")) ||
        n.titulo ||
        id;

    const tituloTexto =
      isCenter && topicoRutaActiva
        ? formatearParrafoEtiqueta(topicoRutaActiva)
        : formatearParrafoEtiqueta(etiquetaBase);

    const subtituloTexto =
      isCenter && topicoRutaActiva ? formatearParrafoEtiqueta(etiquetaBase) : "";

    const lineasTitulo = envolverTextoSvg(tituloTexto, 30, 2);
    const lineasSubtitulo = subtituloTexto ? envolverTextoSvg(subtituloTexto, 34, 2) : [];
    const tituloCompleto = subtituloTexto ? `${tituloTexto} · ${subtituloTexto}` : tituloTexto;

    return { grado: n.grado || "", lineasTitulo, lineasSubtitulo, tituloCompleto };
  };

  const mapaActual = obtenerMapaGuia(codigo);
  const centroNodo = byId.get(codigo);
  const topicsCentro =
    centroNodo?.etiqueta_grafo ||
    (Array.isArray(centroNodo?.lineas_etiqueta) && centroNodo.lineas_etiqueta.join(" ")) ||
    centroNodo?.titulo ||
    mapaActual?.tema_concepto_real ||
    guiaActual?.tema_progresion ||
    guiaActual?.titulo ||
    codigo;

  const textoCentroParrafo = formatearParrafoEtiqueta(`${codigo} · ${topicsCentro}`);

  const svgEdges = dag.aristas
    .map((e) => {
      const p1 = pos.get(e.from);
      const p2 = pos.get(e.to);
      if (!p1 || !p2) return "";
      const x1 = p1.x + colW;
      const y1 = p1.y + nodeH / 2;
      const x2 = p2.x;
      const y2 = p2.y + nodeH / 2;
      const mx = (x1 + x2) / 2;
      const d = `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
      return `<path class="dag-edge" data-from="${escaparHtml(e.from)}" data-to="${escaparHtml(e.to)}" data-rel="${escaparHtml(e.relacion)}" d="${d}" fill="none" stroke="#e68a2e" stroke-width="2" marker-end="url(#dag-arrow-1)" />`;
    })
    .join("");

  const svgNodes = [...pos.entries()]
    .map(([id, p]) => {
      const isCenter = p.role === "center";
      const info = resolverLineasNodo(id, isCenter);
      const fill = isCenter ? "#0f294a" : "#ffffff";
      const stroke = isCenter ? "#0f294a" : "#e68a2e";
      const cTop = isCenter ? "#cbd5e1" : "#64748b";
      const cMain = isCenter ? "#ffffff" : "#0f294a";

      let yCursor = 52;
      const tituloSvg = info.lineasTitulo
        .map((ln) => {
          const el = renderSvgTextoConNiveles(
            ln,
            14,
            yCursor,
            `font-size="13" font-weight="600" fill="${cMain}"`
          );
          yCursor += 19;
          return el;
        })
        .join("");

      const subtituloSvg = info.lineasSubtitulo
        .map((ln, idx) => {
          if (idx === 0) yCursor += 4;
          const el = renderSvgTextoConNiveles(
            ln,
            14,
            yCursor,
            `font-size="12" font-weight="500" fill="${isCenter ? "#e2e8f0" : cTop}"`
          );
          yCursor += 17;
          return el;
        })
        .join("");

      const attrsNavegacion = isCenter
        ? ""
        : `data-jump-guide="${escaparHtml(id)}" role="button" tabindex="0" style="cursor:pointer"`;

      const descInspector = isCenter ? textoCentroParrafo : `${id} · ${info.tituloCompleto}`;

      return `
        <g class="dag-node ${isCenter ? "is-center" : ""}" data-dag-node="${escaparHtml(id)}" data-dag-desc="${escaparHtml(descInspector)}" ${attrsNavegacion} transform="translate(${p.x}, ${p.y})">
          <rect width="${colW}" height="${nodeH}" rx="12" fill="${fill}" stroke="${stroke}" stroke-width="${isCenter ? 2.2 : 1.7}" />
          <text x="14" y="26" font-size="13" font-weight="700" fill="${cTop}">${escaparHtml(id)}${info.grado ? ` · ${escaparHtml(info.grado)}` : ""}</text>
          ${tituloSvg}
          ${subtituloSvg}
        </g>`;
    })
    .join("");

  const renderListaConexiones = (ids, vacio) => {
    if (!ids.length) return `<p class="dag-empty">${escaparHtml(vacio)}</p>`;
    return `<ul class="dag-conn-list">${ids
      .map((id) => {
        const info = resolverLineasNodo(id, id === codigo);
        const resumen = obtenerResumenGuiaPorCodigo(id) || info.tituloCompleto;
        const grado = info.grado ? `<span class="dag-conn-grade">${escaparHtml(info.grado)}</span>` : "";
        return `<li class="dag-conn-item">
          <button type="button" class="chip chip-link" data-jump-guide="${escaparHtml(id)}">${escaparHtml(id)}</button>
          ${grado}
          <span class="dag-conn-summary">${renderTextoConNivelesHtml(resumen)}</span>
        </li>`;
      })
      .join("")}</ul>`;
  };

  const rutasParaMostrar = rutasDeGuia.length
    ? rutasDeGuia
    : rutaActiva
    ? [rutaActiva]
    : [];

  const tabsHtml = rutasParaMostrar.length
    ? `<div class="dag-rutas-tabs" role="${rutasParaMostrar.length > 1 ? "tablist" : "region"}" aria-label="Ruta de esta guía">
        ${rutasParaMostrar
          .map((rid) => {
            const activa = rid === rutaActiva;
            const etiqueta = NOMBRES_RUTAS_CORTAS[rid] || rid;
            if (rutasParaMostrar.length === 1) {
              return `<span class="dag-ruta-tab is-active is-single" aria-current="true">${escaparHtml(etiqueta)}</span>`;
            }
            return `<button type="button" class="dag-ruta-tab ${activa ? "is-active" : ""}" data-dag-ruta="${escaparHtml(rid)}" role="tab" aria-selected="${activa}">${escaparHtml(etiqueta)}</button>`;
          })
          .join("")}
      </div>`
    : "";

  const claveNota = rutaData?.id || rutaData?.ruta_id || rutaActiva;
  const notaRuta = claveNota ? NOTAS_PEDAGOGICAS_RUTAS[claveNota] : null;
  const botonNotaHtml = notaRuta
    ? `<button type="button" class="dag-nota-btn" data-toggle-nota="true" aria-expanded="false">💡 Notas de la ruta</button>`
    : "";

  const panelNotaHtml = notaRuta
    ? `<div class="dag-nota-panel" hidden>
         <strong>${escaparHtml(notaRuta.titulo)}</strong>
         <p>${escaparHtml(notaRuta.resumen)}</p>
         <ul class="clean-list">
           ${notaRuta.puntos.map((p) => `<li>${escaparHtml(p)}</li>`).join("")}
         </ul>
       </div>`
    : "";

  const mapaHref = rutaActiva
    ? `infografias.html?ruta=${encodeURIComponent(rutaActiva)}&guia=${encodeURIComponent(codigo)}`
    : `infografias.html?guia=${encodeURIComponent(codigo)}`;

  return `
    <section class="dag-section" data-dag-guia="${escaparHtml(codigo)}" data-dag-centro="${escaparHtml(textoCentroParrafo)}">
      <div class="dag-header">
        <div>
          <h3>Progresión y conexiones</h3>
        </div>
        <div class="dag-controls">
          ${botonNotaHtml}
          <a class="dag-map-link" href="${mapaHref}">Ver mapa completo ↗</a>
        </div>
      </div>
      ${tabsHtml}
      ${panelNotaHtml}
      <div class="dag-depth-layer is-active" data-dag-depth="1">
        <div class="dag-svg-wrap">
          <svg class="dag-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Subgrafo para ${escaparHtml(codigo)}">
            <defs>
              <marker id="dag-arrow-1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#e68a2e" />
              </marker>
            </defs>
            ${svgEdges}
            ${svgNodes}
          </svg>
        </div>
        <p id="dag-inspector" class="dag-inspector dag-inspector--plano">${renderTextoConNivelesHtml(textoCentroParrafo)}</p>
      </div>
      <div class="dag-connections conn-grid">
        <div class="conn-box">
          <h4>Conexiones anteriores</h4>
          ${renderListaConexiones(inIds, "Sin conexiones anteriores en esta ruta.")}
        </div>
        <div class="conn-box">
          <h4>Conexiones siguientes</h4>
          ${renderListaConexiones(outIds, "Sin conexiones siguientes en esta ruta.")}
        </div>
      </div>
    </section>
  `;
}

function renderDetalleGuiaAula(g) {
  const gi = state.guiasIntro.get(g.grado);
  const ejes = ejesDeGuia(g);
  const codigo = g.guia_id || g.codigo_progresion || "";
  const titulo = g.tema_progresion || g.titulo || g.guia || "Guía";
  const loQueDebemos = obtenerTextoCampo(g, "lo_que_debemos_saber");
  const siSeRequiere = obtenerTextoCampo(g, "si_se_requiere");
  const recomendacion = obtenerTextoCampo(g, "recomendacion");

  const bloqueIntro = gi
    ? `
      <div class="block">
        <h3>Marco de Guía Introductoria (${escaparHtml(gi.grado)})</h3>
        <div class="callout-teal">
          <div class="meta-row" style="margin-bottom:6px">
            <button type="button" class="chip chip-link" data-open-intro="${escaparHtml(gi.grado)}">Abrir ${escaparHtml(gi.guia_id)}</button>
            <span>${escaparHtml(gi.configuracion_curso?.enfoque_pedagogico || "")}</span>
            ${gi.apoyos_aula?.estrategia_diferenciacion?.metodo ? `<span>· Método ${escaparHtml(gi.apoyos_aula.estrategia_diferenciacion.metodo)}</span>` : ""}
          </div>
          ${renderBarraSesion(gi.configuracion_curso?.estructura_sesion_estandar || [])}
        </div>
      </div>`
    : "";

  const aprendizajes = Array.isArray(g.aprendizajes) ? g.aprendizajes : [];
  const sesiones = Array.isArray(g.sesiones) ? g.sesiones : [];
  const adaptaciones = Array.isArray(g.adaptaciones) ? g.adaptaciones : [];

  const clavesConocidas = new Set([
    "guia_id", "codigo_progresion", "archivo_pdf", "isbn", "licencia",
    "grado", "grado_numerico", "guia", "guia_numerico", "tipo_guia",
    "perfil", "titulo", "tema_progresion", "ejes_tematicos", "ejes",
    "identificacion_de_los_aprendizajes", "identificacion_de-los_aprendizajes",
    "resumen_de_la_guia", "lo_que_debemos_saber", "lo_que_debemos_saber_modificado",
    "si_se_requiere", "si_se_requiere_modificado", "recomendacion", "recomendacion_modificado",
    "aprendizajes", "sesiones", "adaptaciones", "otros_datos_relevantes",
    "sesiones_extendidas", "saberes_previos_extendidos",
  ]);

  const saberes = extraerSaberesPrevios(g);

  const clavesYaMaquetadas = new Set([
    ...clavesConocidas,
    "continuidad", "continuidad_guias", "conexiones", "dependencias",
    "mapa_dependencias", "saberes_previos", "conocimientos_previos",
    "prerequisitos", "prerrequisitos",
  ]);

  const bloquesExtra = Object.entries(g)
    .filter(([k, v]) => !clavesYaMaquetadas.has(k) && v !== null && v !== undefined && v !== "")
    .map(([k, v]) => {
      const cuerpo = formatearValorLibre(v);
      if (!cuerpo) return "";
      const tituloBloque = escaparHtml(k.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase()));
      return `<div class="section-card"><h3>${tituloBloque}</h3>${cuerpo}</div>`;
    })
    .filter(Boolean)
    .join("");

  const itemsAprendizajeHtml = aprendizajes.length
    ? `<div class="section-card">
        <h3>Aprendizajes</h3>
        <ul class="poster-list">${aprendizajes
          .map((ap) => {
            if (typeof ap === "string") return `<li>${renderTextoConNivelesHtml(ap)}</li>`;
            const etiqueta = [ap.nivel ? `${ap.nivel}` : "", ap.tema || ap.subtema_canonico || ""]
              .filter(Boolean)
              .join(" — ");
            return `<li>${renderTextoConNivelesHtml(etiqueta || JSON.stringify(ap))}</li>`;
          })
          .join("")}</ul>
      </div>`
    : "";

  const saberesHtml = `
    <section class="prior-box" aria-label="Saberes previos">
      <div class="prior-header">
        <div>
          <h3>Saberes previos requeridos</h3>
          <p class="section-sub" style="margin:0">Verifica estos puntos antes de planificar la clase</p>
        </div>
        <button type="button" class="btn-copy-checklist" id="btn-copiar-saberes" data-checklist="${escaparHtml(saberes.join("\n"))}">
          Copiar lista de saberes
        </button>
      </div>
      ${
        saberes.length
          ? `<ul class="checklist-items">${saberes
              .map(
                (s, i) => `
              <li class="checklist-row">
                <input type="checkbox" id="chk-saber-${i}" />
                <label for="chk-saber-${i}">${renderTextoConNivelesHtml(s)}</label>
              </li>`
              )
              .join("")}</ul>`
          : `<p class="placeholder-note">Sin saberes previos registrados en este JSON (maqueta lista para cuando se incorporen).</p>`
      }
    </section>
  `;

  const progresionHtml = renderSubgrafoDAG(g);
  const urlDescarga = resolverUrlDescargaGuia(g);
  const descargaHtml = urlDescarga
    ? `<a class="btn-download-guide" href="${escaparHtml(urlDescarga)}" target="_blank" rel="noopener noreferrer">Descargar guía ↗</a>`
    : `<span class="btn-download-guide is-disabled" title="Sin enlace de descarga en el JSON">Descargar guía ↗</span>`;

  return `
    <div class="detail-header">
      <div class="detail-header-top">
        <div class="meta-row">
          <span class="code-pill code-pill-lg">${escaparHtml(codigo)}</span>
          <span>${escaparHtml(g.grado || "")}</span>
          ${g.guia ? `<span>·</span><span>${escaparHtml(g.guia)}</span>` : ""}
          ${g.perfil ? `<span>·</span><span>${escaparHtml(g.perfil)}</span>` : ""}
          ${g.isbn ? `<span>· ISBN ${escaparHtml(g.isbn)}</span>` : ""}
        </div>
        ${descargaHtml}
      </div>
      <h2>${renderTextoConNivelesHtml(titulo)}</h2>
      <div class="meta-row">${ejes.map((e) => `<span class="chip">${escaparHtml(e)}</span>`).join("")}</div>
    </div>

    <section class="section-card" aria-label="Resumen de la guía">
      <h3>Resumen de la guía</h3>
      ${g.resumen_de_la_guia ? `<p>${renderTextoConNivelesHtml(g.resumen_de_la_guia)}</p>` : `<p class="placeholder-note">Resumen pendiente de incorporación en el JSON de esta guía (espacio maquetado).</p>`}
    </section>

    ${saberesHtml}
    ${progresionHtml}
    ${itemsAprendizajeHtml}
    ${bloqueIntro}
    ${loQueDebemos ? `<div class="section-card"><h3>Lo que debemos saber</h3><div class="callout"><p>${renderTextoConNivelesHtml(loQueDebemos)}</p></div></div>` : ""}
    ${siSeRequiere ? `<div class="section-card"><h3>Si se requiere</h3><div class="callout callout-warn"><p>${renderTextoConNivelesHtml(siSeRequiere)}</p></div></div>` : ""}
    ${recomendacion ? `<div class="section-card"><h3>Recomendaciones</h3><p>${renderTextoConNivelesHtml(recomendacion)}</p></div>` : ""}
    ${adaptaciones.length ? `<div class="section-card"><h3>Adaptaciones de inclusión</h3><ul class="clean-list">${adaptaciones.map((a) => `<li>${formatearValorLibre(a)}</li>`).join("")}</ul></div>` : ""}
    ${
      sesiones.length
        ? `<div class="section-card"><h3>Secuencias o sesiones (${sesiones.length})</h3>${sesiones
            .map((s, idx) => {
              const tituloSes = s.numero || s.sesion || s.titulo || `Sesión ${idx + 1}`;
              const metaPartes = [
                s.modalidad ? `Modalidad: ${s.modalidad}` : "",
                s.enfoque ? `Enfoque: ${s.enfoque}` : "",
              ].filter(Boolean);
              const cuerpoSes = s.desarrollo || s.resumen || s.descripcion || "";
              return `
          <article class="session-card">
            <h4>${renderTextoConNivelesHtml(tituloSes)}</h4>
            ${metaPartes.length ? `<div class="meta-row" style="margin-bottom:6px">${metaPartes.map((m) => `<span class="chip">${escaparHtml(m)}</span>`).join("")}</div>` : ""}
            ${cuerpoSes ? `<p>${renderTextoConNivelesHtml(cuerpoSes)}</p>` : ""}
          </article>`;
            })
            .join("")}</div>`
        : ""
    }
    ${Array.isArray(g.otros_datos_relevantes) && g.otros_datos_relevantes.length ? `<div class="section-card section-card--secondary"><h3>Otros datos relevantes</h3><ul class="clean-list">${g.otros_datos_relevantes.map((dato) => `<li>${renderTextoConNivelesHtml(dato)}</li>`).join("")}</ul></div>` : ""}
    ${bloquesExtra}
  `;
}

function renderDetalle() {
  const item = state.filtrados.find((x) => idGuia(x) === state.seleccionadoId);
  if (!item) {
    if (state.vista === "intro" && state.guiasIntro.size === 0) {
      const okList = state.diagnosticoIntro.intentosOk.length
        ? state.diagnosticoIntro.intentosOk.map((x) => `<li><code>${escaparHtml(x)}</code></li>`).join("")
        : "<li>Ningún archivo de guías 0 respondió HTTP 200.</li>";
      const rejList = state.diagnosticoIntro.rechazados.length
        ? state.diagnosticoIntro.rechazados
            .map(
              (r) =>
                `<li><code>${escaparHtml(r.origen)}</code> — grado: <code>${escaparHtml(String(r.gradoRaw || "(vacío)"))}</code></li>`
            )
            .join("")
        : "";
      els.detalle.innerHTML = `
        <div class="empty-state" style="text-align:left;max-width:760px;margin:0 auto">
          <h2>Diagnóstico: 0 Guías Introductorias cargadas</h2>
          <p>Ruta esperada de Guías 0: <code>salida_json/guias_0/</code></p>
          <ul class="clean-list">${okList}</ul>
          ${rejList ? `<ul class="clean-list">${rejList}</ul>` : ""}
        </div>`;
      return;
    }
    els.detalle.innerHTML =
      '<div class="empty-state"><h2>Sin selección</h2><p>Ajusta los filtros o selecciona una guía de la lista.</p></div>';
    return;
  }

  if (state.vista === "intro" || item.tipo_guia === "introductoria") {
    els.detalle.innerHTML = renderDetalleIntroductoria(item);
  } else {
    els.detalle.innerHTML = renderDetalleGuiaAula(fusionarGuiaConExtendido(item));
  }
}

function cambiarVista(vista) {
  state.vista = vista;
  const esGuias = vista === "guias";
  els.tabGuias.classList.toggle("is-active", esGuias);
  els.tabGuias.setAttribute("aria-selected", String(esGuias));
  els.tabIntro.classList.toggle("is-active", !esGuias);
  els.tabIntro.setAttribute("aria-selected", String(!esGuias));
  aplicarFiltros();
}

function normalizarGradoIntro(raw) {
  if (!raw) return "";
  const s = String(raw).trim();
  if (/^transici[oó]n$/i.test(s) || /^t$/i.test(s) || /0\s*[-–]?\s*transici/i.test(s)) {
    return "Transición";
  }
  const m = s.match(/\b(1[01]|[1-9])\b/);
  if (m) return `Grado ${m[1]}°`;
  return s;
}

function registrarGuiaIntroductoria(obj, origen = "") {
  if (!obj || typeof obj !== "object") return;
  if (Array.isArray(obj.guias_introductorias)) {
    obj.guias_introductorias.forEach((item) => registrarGuiaIntroductoria(item, origen));
    return;
  }
  if (Array.isArray(obj.guias)) {
    const intros = obj.guias.filter((x) => x && x.tipo_guia === "introductoria");
    if (intros.length) {
      intros.forEach((item) => registrarGuiaIntroductoria(item, origen));
      return;
    }
  }
  const gradoRaw =
    obj.grado ||
    obj.grado_escolar ||
    obj.nivel ||
    obj.nombre_grado ||
    obj.metadatos?.grado ||
    obj.titulo ||
    "";
  const gradoNorm = normalizarGradoIntro(gradoRaw);
  if (!gradoNorm) {
    state.diagnosticoIntro.rechazados.push({ origen, gradoRaw });
    return;
  }
  const normalizado = {
    ...obj,
    grado: gradoNorm,
    guia_id: obj.guia_id || obj.codigo || obj.codigo_progresion || `G0-${gradoNorm}`,
    tipo_guia: "introductoria",
  };
  const claveMapa = state.guiasIntro.has(gradoNorm)
    ? `${gradoNorm} (${normalizado.guia_id || origen})`
    : gradoNorm;
  state.guiasIntro.set(claveMapa, normalizado);
}

async function cargarMapaCurricular() {
  return 0;
}

async function cargarGuiasAulaIniciales() {
  const candidatos = [
    "salida_json/data/progresion_pensamiento_computacional_colombia-v4.json",
    "salida_json/data/pensamiento_computacional.json",
  ];
  for (const ruta of candidatos) {
    try {
      const resp = await fetch(`${ruta}?t=${Date.now()}`, { cache: "no-store" });
      if (resp.ok) {
        const datos = await resp.json();
        const arr = Array.isArray(datos) ? datos : datos.guias || [];
        state.guias = [...arr].sort(compararGuias);
        return ruta;
      }
    } catch (_e) {}
  }
  return null;
}

async function cargarArchivoGuia0(rutaRelativa) {
  try {
    const resp = await fetch(`${rutaRelativa}?t=${Date.now()}`, { cache: "no-store" });
    if (!resp.ok) return;
    const data = await resp.json();
    state.diagnosticoIntro.intentosOk.push(rutaRelativa);
    if (Array.isArray(data)) data.forEach((d) => registrarGuiaIntroductoria(d, rutaRelativa));
    else registrarGuiaIntroductoria(data, rutaRelativa);
  } catch (e) {
    state.diagnosticoIntro.errores.push(`${rutaRelativa}: ${e?.message || e}`);
  }
}

async function cargarGuiasIntroductoriasIniciales() {
  const ruta = "salida_json/guias_0";
  const archivos = [
    "articles-411744_recurso_1.json",
    "articles-411748_recurso_1.json",
    "articles-411754_recurso_1.json",
    "articles-411761_recurso_1.json",
    "articles-411768_recurso_1.json",
    "articles-411775_recurso_1.json",
    "articles-411783_recurso_1.json",
    "articles-411791_recurso_1.json",
    "articles-411798_recurso_1.json",
    "articles-411806_recurso_1.json",
    "articles-411810_recurso_1.json",
    "articles-411814_recurso_1.json",
  ];

  await Promise.all(archivos.map((archivo) => cargarArchivoGuia0(`${ruta}/${archivo}`)));
  return state.guiasIntro.size;
}

async function cargarExtendidosGuias() {
  if (!Array.isArray(state.guias) || !state.guias.length) return 0;
  const codigosIntro = [
    "T.0", "1.0", "2.0", "3.0", "4.0", "5.0",
    "6.0", "7.0", "8.0", "9.0", "10.0", "11.0",
  ];
  const codigosUnicos = [
    ...new Set([
      ...state.guias.map((g) => normalizarCodigoGuia(g)).filter(Boolean),
      ...codigosIntro,
    ]),
  ];

  await Promise.all(
    codigosUnicos.map(async (cod) => {
      if (state.extendidoMap.has(cod)) return;
      for (const ruta of [
        `salida_json/extendido/${cod}.json`,
        `salida_json/extendido/${cod.toLowerCase()}.json`,
      ]) {
        try {
          const resp = await fetch(`${ruta}?t=${Date.now()}`, { cache: "no-store" });
          if (resp.ok) {
            const data = await resp.json();
            state.extendidoMap.set(String(data?.codigo || cod).trim(), data);
            state.extendidoMap.set(cod, data);
            break;
          }
        } catch (_e) {}
      }
    })
  );

  state.guias = state.guias.map((g) => fusionarGuiaConExtendido(g));
  return state.extendidoMap.size;
}

async function cargarGrafosRutas() {
  const base = "salida_json/grafos";
  const archivosRutas = [
    "ruta_1_logica_programacion.json",
    "ruta_2_computacion_fisica.json",
    "ruta_3_practicas_datos.json",
    "ruta_4_ia_etica_seguridad.json",
    "ruta_5_modelacion_simulacion.json",
  ];

  state.grafosRutas = {};
  state.indiceGrafos = {};

  try {
    const respIdx = await fetch(`${base}/indice_grafos_guias.json?t=${Date.now()}`, {
      cache: "no-store",
    });
    if (respIdx.ok) {
      const idxData = await respIdx.json();
      state.indiceGrafos = idxData?.guias || idxData || {};
    }
  } catch (_e) {}

  await Promise.all(
    archivosRutas.map(async (archivo) => {
      try {
        const resp = await fetch(`${base}/${archivo}?t=${Date.now()}`, { cache: "no-store" });
        if (!resp.ok) return;
        const data = await resp.json();
        const rutaId = data?.ruta_id || data?.tema_id || archivo.replace(/\.json$/, "");
        state.grafosRutas[rutaId] = data;
      } catch (_e) {}
    })
  );

  return Object.keys(state.grafosRutas).length;
}

function construirVecinosDesdeRuta(rutaData, codigoActual, profundidad = 1) {
  const rawTarget = String(codigoActual || "").trim();
  const target = normalizarCodigoGuia(rawTarget) || rawTarget;
  if (!target) return { nodos: [], aristas: [] };

  const byId = new Map();

  for (const n of rutaData?.nodos || []) {
    const rawId = String(n?.id || "").trim();
    const normId = normalizarCodigoGuia(rawId) || rawId;
    if (normId && !byId.has(normId)) {
      byId.set(normId, { ...n, id: normId });
    }
  }

  const aristasNorm = (rutaData?.aristas || []).map((e) => ({
    from: normalizarCodigoGuia(e?.from) || String(e?.from || "").trim(),
    to: normalizarCodigoGuia(e?.to) || String(e?.to || "").trim(),
    relacion: e?.relacion || "Progresión por ruta",
  }));

  const existeEnAristas = aristasNorm.some((e) => e.from === target || e.to === target);
  if (!byId.has(target) && !existeEnAristas) {
    return { nodos: [], aristas: [] };
  }

  if (!byId.has(target)) {
    byId.set(target, {
      id: target,
      grado: "",
      titulo: target,
      etiqueta_grafo: "",
      lineas_etiqueta: [],
    });
  }

  const inIds = new Set();
  const outIds = new Set();
  const aristasUsadas = [];
  const seenEdge = new Set();

  const addEdge = (from, to, direccion, relacion) => {
    const k = `${from}->${to}:${direccion}`;
    if (seenEdge.has(k)) return;
    seenEdge.add(k);
    aristasUsadas.push({ from, to, direccion, relacion: relacion || "Progresión por ruta" });
  };

  let fronIn = [target];
  const visIn = new Set([target]);
  for (let d = 1; d <= profundidad; d++) {
    const next = [];
    for (const id of fronIn) {
      for (const e of aristasNorm) {
        if (e.to === id && !visIn.has(e.from)) {
          visIn.add(e.from);
          inIds.add(e.from);
          next.push(e.from);
          addEdge(e.from, e.to, "in", e.relacion);
        }
      }
    }
    fronIn = next;
  }

  let fronOut = [target];
  const visOut = new Set([target]);
  for (let d = 1; d <= profundidad; d++) {
    const next = [];
    for (const id of fronOut) {
      for (const e of aristasNorm) {
        if (e.from === id && !visOut.has(e.to)) {
          visOut.add(e.to);
          outIds.add(e.to);
          next.push(e.to);
          addEdge(e.from, e.to, "out", e.relacion);
        }
      }
    }
    fronOut = next;
  }

  const nodos = [];
  for (const id of [target, ...inIds, ...outIds]) {
    const raw = byId.get(id);
    if (!raw) continue;
    nodos.push({
      id: raw.id,
      grado: raw.grado || "",
      titulo: raw.titulo || raw.id,
      etiqueta_grafo: raw.etiqueta_grafo || "",
      lineas_etiqueta: Array.isArray(raw.lineas_etiqueta) ? raw.lineas_etiqueta : [],
    });
  }
  return { nodos, aristas: aristasUsadas };
}

async function iniciar() {
  const [fuenteGuias, numIntro, numMapa, numGrafos] = await Promise.all([
    cargarGuiasAulaIniciales(),
    cargarGuiasIntroductoriasIniciales(),
    cargarMapaCurricular(),
    cargarGrafosRutas(),
  ]);

  const numExt = fuenteGuias ? await cargarExtendidosGuias() : 0;

  if (fuenteGuias || numIntro > 0) {
    els.estadoFuentes.textContent = `Cargado: ${state.guias.length} Guías · ${numIntro} Intro · ${numExt} Extendidos · ${numMapa} Mapa · ${numGrafos} Grafos`;
    poblarFiltros();
    aplicarFiltros();
  } else {
    els.contador.textContent = "Sin datos cargados";
    els.estadoFuentes.textContent = "Sirve la app con un servidor HTTP local (python3 -m http.server 8000)";
  }
}

els.tabGuias.addEventListener("click", () => cambiarVista("guias"));
els.tabIntro.addEventListener("click", () => cambiarVista("intro"));
els.filtroTexto.addEventListener("input", aplicarFiltros);
els.filtroGrado.addEventListener("change", aplicarFiltros);
els.filtroEje.addEventListener("change", aplicarFiltros);

els.btnLimpiar.addEventListener("click", () => {
  els.filtroTexto.value = "";
  els.filtroGrado.value = "";
  els.filtroEje.value = "";
  aplicarFiltros();
});

function resolverIdGuiaSeleccionable(idOcodigo) {
  const raw = String(idOcodigo || "").trim();
  if (!raw) return "";

  const exacto = state.guias.find((g) => idGuia(g) === raw);
  if (exacto) return idGuia(exacto);

  const norm = normalizarCodigoGuia(raw);
  const candidatos = state.guias.filter((g) => {
    const gid = String(g.guia_id || g.codigo_progresion || idGuia(g) || "").trim();
    return normalizarCodigoGuia(gid) === norm || idGuia(g).startsWith(`${raw}_`);
  });

  if (!candidatos.length) return raw;
  const docente = candidatos.find((g) => String(g.perfil || "").toLowerCase() === "docente");
  return idGuia(docente || candidatos[0]);
}

function seleccionarGuia(idOcodigo, { vista = "guias", limpiarFiltros = false, scrollDetalle = false } = {}) {
  const resolvedId = resolverIdGuiaSeleccionable(idOcodigo);
  if (!resolvedId) return;

  if (limpiarFiltros) {
    els.filtroTexto.value = "";
    els.filtroGrado.value = "";
    els.filtroEje.value = "";
  }

  state.dagRutaActiva = null;
  state.seleccionadoId = resolvedId;

  if (vista && state.vista !== vista) {
    cambiarVista(vista);
  } else {
    aplicarFiltros();
  }

  if (scrollDetalle && els?.detalle) {
    els.detalle.dataset.guiaActiva = resolvedId;
    els.detalle.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}

els.lista.addEventListener("click", (ev) => {
  const btn = ev.target.closest(".guide-item");
  if (!btn) return;
  state.dagRutaActiva = null;
  state.seleccionadoId = btn.dataset.id;
  renderLista();
  renderDetalle();
});

els.detalle.addEventListener("click", (ev) => {
  const btnNota = ev.target.closest("[data-toggle-nota]");
  if (btnNota) {
    const sec = btnNota.closest(".dag-section");
    const panel = sec?.querySelector(".dag-nota-panel");
    if (!panel) return;
    const abierto = panel.hasAttribute("hidden");
    if (abierto) {
      panel.removeAttribute("hidden");
      btnNota.setAttribute("aria-expanded", "true");
      btnNota.classList.add("is-active");
    } else {
      panel.setAttribute("hidden", "");
      btnNota.setAttribute("aria-expanded", "false");
      btnNota.classList.remove("is-active");
    }
    return;
  }

  const btnDagRuta = ev.target.closest("[data-dag-ruta]");
  if (btnDagRuta) {
    state.dagRutaActiva = btnDagRuta.dataset.dagRuta;
    renderDetalle();
    return;
  }

  const btnDag = ev.target.closest("[data-dag-toggle]");
  if (btnDag) {
    const depth = btnDag.dataset.dagToggle;
    const sec = btnDag.closest(".dag-section");
    if (!sec) return;
    sec.querySelectorAll("[data-dag-toggle]").forEach((b) => b.classList.toggle("is-active", b === btnDag));
    sec.querySelectorAll("[data-dag-depth]").forEach((l) => l.classList.toggle("is-active", l.dataset.dagDepth === depth));
    return;
  }

  const btnCopySaberes = ev.target.closest("#btn-copiar-saberes");
  if (btnCopySaberes) {
    const texto = btnCopySaberes.dataset.checklist || "";
    if (texto && navigator.clipboard) {
      navigator.clipboard.writeText(texto).then(() => {
        const prev = btnCopySaberes.textContent;
        btnCopySaberes.textContent = "¡Copiado!";
        setTimeout(() => {
          btnCopySaberes.textContent = prev;
        }, 1400);
      });
    }
    return;
  }

  const btnIntro = ev.target.closest("[data-open-intro]");
  if (btnIntro) {
    const gi = state.guiasIntro.get(btnIntro.dataset.openIntro);
    if (gi) {
      els.filtroTexto.value = "";
      els.filtroGrado.value = gi.grado;
      els.filtroEje.value = "";
      state.seleccionadoId = idGuia(gi);
      cambiarVista("intro");
    }
    return;
  }

  const btnJump = ev.target.closest("[data-jump-guide]");
  if (btnJump) {
    const rawDestino = btnJump.dataset.jumpGuide || "";
    const normDestino = normalizarCodigoGuia(rawDestino);
    const destino = state.guias.find((g) => {
      const cod = g.guia_id || g.codigo_progresion || "";
      return cod === rawDestino || (normDestino && normalizarCodigoGuia(g) === normDestino);
    });
    if (destino) {
      const dagAntes = els.detalle.querySelector(".dag-section");
      const topAntes = dagAntes ? dagAntes.getBoundingClientRect().top : null;
      const esClickEnGrafo = Boolean(btnJump.closest(".dag-section"));

      seleccionarGuia(idGuia(destino), { vista: "guias", limpiarFiltros: true });

      if (esClickEnGrafo && topAntes !== null) {
        requestAnimationFrame(() => {
          const dagDespues = els.detalle.querySelector(".dag-section");
          if (!dagDespues) return;
          const delta = dagDespues.getBoundingClientRect().top - topAntes;
          if (Math.abs(delta) > 1) {
            window.scrollBy({ top: delta, behavior: "instant" });
          }
        });
      }
    }
  }
});

els.detalle.addEventListener("mouseover", (ev) => {
  const node = ev.target.closest("[data-dag-node]");
  const edge = ev.target.closest("[data-dag-edge]");
  const sec = ev.target.closest(".dag-section");
  if (!sec) return;
  const inspector = sec.querySelector("#dag-inspector");
  if (!inspector) return;

  sec.querySelectorAll(".dag-edge").forEach((el) => el.classList.remove("is-highlighted"));
  sec.querySelectorAll(".dag-node").forEach((el) => el.classList.remove("is-dimmed"));

  if (edge) {
    edge.classList.add("is-highlighted");
    inspector.innerHTML = renderTextoConNivelesHtml(
      formatearParrafoEtiqueta(
        `Arista ${edge.dataset.from} → ${edge.dataset.to} · ${edge.dataset.rel || "Conexión"}`
      )
    );
  } else if (node) {
    const id = node.dataset.dagNode;
    const edges = [...sec.querySelectorAll(".dag-edge")];
    const conectadas = edges.filter((e) => e.dataset.from === id || e.dataset.to === id);
    const vecinos = new Set([id]);
    conectadas.forEach((e) => {
      e.classList.add("is-highlighted");
      vecinos.add(e.dataset.from);
      vecinos.add(e.dataset.to);
    });
    sec.querySelectorAll(".dag-node").forEach((n) => {
      n.classList.toggle("is-dimmed", !vecinos.has(n.dataset.dagNode));
    });

    const textoInspector = node.classList.contains("is-center")
      ? sec.getAttribute("data-dag-centro") || id
      : node.dataset.dagDesc || id;
    inspector.innerHTML = renderTextoConNivelesHtml(formatearParrafoEtiqueta(textoInspector));
  }
});

els.detalle.addEventListener("mouseout", (ev) => {
  const node = ev.target.closest("[data-dag-node]");
  const edge = ev.target.closest("[data-dag-edge]");
  const sec = (node || edge)?.closest(".dag-section");
  if (!sec) return;

  if (node && ev.relatedTarget && node.contains(ev.relatedTarget)) return;

  sec.querySelectorAll(".dag-edge").forEach((el) => el.classList.remove("is-highlighted"));
  sec.querySelectorAll(".dag-node").forEach((el) => el.classList.remove("is-dimmed"));

  const inspector = sec.querySelector("#dag-inspector");
  const centro = sec.getAttribute("data-dag-centro") || "";
  if (inspector && centro) inspector.innerHTML = renderTextoConNivelesHtml(centro);
});

els.detalle.addEventListener("mouseleave", () => {
  const sec = els.detalle.querySelector(".dag-section");
  if (!sec) return;
  sec.querySelectorAll(".dag-edge").forEach((el) => el.classList.remove("is-highlighted"));
  sec.querySelectorAll(".dag-node").forEach((el) => el.classList.remove("is-dimmed"));
  const inspector = sec.querySelector("#dag-inspector");
  const centro = sec.getAttribute("data-dag-centro") || "";
  if (inspector && centro) inspector.innerHTML = renderTextoConNivelesHtml(centro);
});

iniciar();
