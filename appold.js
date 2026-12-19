const APP_VERSION = "v2026.12.17-1748";
console.info("[Secuencia Curricular] VERSION:", APP_VERSION);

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

const PREFIJOS_GRADO = [
  ["T", "Transición"],
  ["1", "Grado 1°"],
  ["2", "Grado 2°"],
  ["3", "Grado 3°"],
  ["4", "Grado 4°"],
  ["5", "Grado 5°"],
  ["6", "Grado 6°"],
  ["7", "Grado 7°"],
  ["8", "Grado 8°"],
  ["9", "Grado 9°"],
  ["10", "Grado 10°"],
  ["11", "Grado 11°"],
];

const state = {
  guias: [],
  guiasIntro: new Map(),
  vista: "guias",
  filtrados: [],
  seleccionadoId: null,
  modoDocente: true,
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
  btnModoDocente: document.getElementById("btn-modo-docente"),
  btnModoLiteral: document.getElementById("btn-modo-literal"),
  indicadorModo: document.getElementById("indicador-modo"),
  contador: document.getElementById("contador-resultados"),
  contadorIntro: document.getElementById("contador-intro"),
  estadoFuentes: document.getElementById("estado-fuentes"),
  lista: document.getElementById("lista-items"),
  detalle: document.getElementById("detalle-item"),
};

function idGuia(g) {
  return `${g.guia_id || g.codigo_progresion || ""}_${g.perfil || "Docente"}`;
}

function claveOrdenCodigo(codigo) {
  const partes = String(codigo || "").split(".");
  const grado = partes[0] === "T" ? 0 : parseInt(partes[0], 10);
  const num = parseInt(partes[1], 10);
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
      // Si el string entero ya es un eje conocido o código, no partirlo por comas/y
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
        const subPartes = p.includes(" y ") && !ORDEN_EJES.some((e) => e.toLowerCase().includes(p.trim().toLowerCase()))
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
  const literal = guia[campoBase];
  if (state.modoDocente) {
    return (modificado && modificado.trim()) || literal || "";
  }
  return literal || "";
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
        // No entrar en conexiones ni en ramas "siguientes" dentro de conexiones
        if (k === "conexiones" || k === "siguientes") continue;
        recolectarHastaAprendizajes(val[k], acc, k);
        if (k === "aprendizajes") {
          break;
        }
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
      item._coincidenciasBusqueda = 0;
      return true;
    }

    const camposAdaptados = [
      obtenerTextoCampo(item, "lo_que_debemos_saber"),
      obtenerTextoCampo(item, "si_se_requiere"),
      obtenerTextoCampo(item, "recomendacion"),
      ...ejesDeGuia(item),
    ];
    const bolsa = normalizarBusqueda(
      [...camposAdaptados, ...recolectarHastaAprendizajes(item)].join(" ")
    );

    const coincideTodo = terminos.every((termino) => bolsa.includes(termino));
    if (!coincideTodo) return false;

    let totalCoincidencias = 0;
    for (const termino of terminos) {
      if (!termino) continue;
      const escapado = termino.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const matches = bolsa.match(new RegExp(escapado, "g"));
      totalCoincidencias += matches ? matches.length : 0;
    }
    item._coincidenciasBusqueda = totalCoincidencias;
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

      if (esIntro) {
        const cantInternas = (item.guias_vinculadas || []).length;
        return `
          <li>
            <button type="button" class="guide-item ${selected}" data-id="${escaparHtml(id)}">
              <div class="guide-item-top">
                <span class="guide-code-group">
                  <span class="code-pill code-pill-intro">${escaparHtml(codigo)}</span>
                  ${item._coincidenciasBusqueda > 0 ? `<span class="match-badge">${item._coincidenciasBusqueda} ${item._coincidenciasBusqueda === 1 ? "resultado" : "resultados"}</span>` : ""}
                </span>
                <span class="profile-tag">${escaparHtml(item.perfil || "Docente")}</span>
              </div>
              <p class="guide-item-title">${escaparHtml(titulo)}</p>
              <div class="guide-item-meta">${escaparHtml(item.grado)} · ${cantInternas} guías internas</div>
            </button>
          </li>
        `;
      }

      const ejes = ejesDeGuia(item);
      const resumenEjes = ejes.length > 2 ? `${ejes.slice(0, 2).join(" · ")} (+${ejes.length - 2})` : ejes.join(" · ");
      return `
        <li>
          <button type="button" class="guide-item ${selected}" data-id="${escaparHtml(id)}">
            <div class="guide-item-top">
              <span class="guide-code-group">
                <span class="code-pill">${escaparHtml(codigo)}</span>
                ${item._coincidenciasBusqueda > 0 ? `<span class="match-badge">${item._coincidenciasBusqueda} ${item._coincidenciasBusqueda === 1 ? "resultado" : "resultados"}</span>` : ""}
              </span>
              <span class="profile-tag">${escaparHtml(item.perfil || "Docente")}</span>
            </div>
            <p class="guide-item-title">${escaparHtml(titulo)}</p>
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
      (m) => `<li><strong>${escaparHtml(m.momento)} (${m.porcentaje_tiempo}%):</strong> ${escaparHtml(m.etiqueta)}</li>`
    )
    .join("");
  return `<div class="bar-wrap">${barra}</div><ul class="clean-list">${leyenda}</ul>`;
}

function renderDetalleIntroductoria(gi) {
  const cfg = gi.configuracion_curso || {};
  const apoyos = gi.apoyos_aula || {};
  const roles = apoyos.roles_equipo_sugeridos || {};
  const anexos = gi.evaluacion_y_anexos?.anexos_disponibles || [];
  const guiasInternas = gi.guias_vinculadas || [];

  return `
    <div class="detail-header">
      <div class="meta-row">
        <span class="code-pill code-pill-intro">${escaparHtml(gi.guia_id)}</span>
        <span>${escaparHtml(gi.grado)}</span>
        <span>·</span>
        <span>Guía Introductoria</span>
        <span>·</span>
        <span>${escaparHtml(gi.perfil || "Docente")}</span>
        ${gi.isbn ? `<span>· ISBN ${escaparHtml(gi.isbn)}</span>` : ""}
        ${gi.licencia ? `<span>· ${escaparHtml(gi.licencia)}</span>` : ""}
      </div>
      <h2>${escaparHtml(gi.titulo || `Guía introductoria — ${gi.grado}`)}</h2>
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
            <h4>${escaparHtml(v.titulo_guia_0)}</h4>
            <p>${escaparHtml(v.resumen || "")}</p>
          </article>`
            )
            .join("")}</div>`
        : '<div class="block"><h3>Guías internas del grado</h3><p>Sin guías internas registradas en este documento.</p></div>'
    }

    ${
      (cfg.estructura_sesion_estandar || []).length
        ? `<div class="block"><h3>Estructura estándar de la sesión</h3>${renderBarraSesion(cfg.estructura_sesion_estandar)}</div>`
        : ""
    }

    ${
      (cfg.modalidades_uso || []).length
        ? `<div class="block"><h3>Modalidades de uso</h3><div class="conn-grid">${cfg.modalidades_uso
            .map(
              (m) => `<div class="conn-box"><h4>Modalidad ${escaparHtml(m.id)}</h4><p>${escaparHtml(m.descripcion)}</p></div>`
            )
            .join("")}</div></div>`
        : ""
    }

    <div class="block">
      <h3>Apoyos de aula y diferenciación</h3>
      <div class="conn-grid">
        <div class="conn-box">
          <h4>Roles sugeridos (Opción 1)</h4>
          <ul class="clean-list">${(roles.opcion_1 || [])
            .map((r) => `<li><strong>${escaparHtml(r.rol)}:</strong> ${escaparHtml(r.funcion)}</li>`)
            .join("")}</ul>
        </div>
        <div class="conn-box">
          <h4>Programación en pares (Opción 2)</h4>
          <ul class="clean-list">${(roles.opcion_2_programacion_pares || [])
            .map((r) => `<li><strong>${escaparHtml(r.rol)}:</strong> ${escaparHtml(r.funcion)}</li>`)
            .join("")}</ul>
        </div>
      </div>
      ${
        apoyos.estrategia_diferenciacion?.metodo
          ? `<div class="callout-teal" style="margin-top:12px"><strong>Diferenciación (${escaparHtml(apoyos.estrategia_diferenciacion.metodo)}):</strong> ${escaparHtml(apoyos.estrategia_diferenciacion.descripcion)}</div>`
          : ""
      }
      ${
        (apoyos.cierre_brechas_genero || []).length
          ? `<div style="margin-top:12px"><strong>Estrategias para cierre de brechas de género:</strong><ul class="clean-list">${apoyos.cierre_brechas_genero
              .map((it) => `<li>${escaparHtml(it)}</li>`)
              .join("")}</ul></div>`
          : ""
      }
    </div>

    ${
      anexos.length
        ? `<div class="block"><h3>Anexos disponibles</h3><ul class="clean-list">${anexos
            .map((a) => `<li><strong>${escaparHtml(a.codigo)}:</strong> ${escaparHtml(a.nombre)}</li>`)
            .join("")}</ul></div>`
        : ""
    }
  `;
}

function formatearValorLibre(val) {
  if (val === null || val === undefined) return "";
  if (typeof val === "string" || typeof val === "number" || typeof val === "boolean") {
    return escaparHtml(String(val));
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
        const etiqueta = escaparHtml(k.replace(/_/g, " "));
        return `<li><strong>${etiqueta}:</strong> ${sub}</li>`;
      })
      .filter(Boolean);
    return filas.length ? `<ul class="clean-list">${filas.join("")}</ul>` : "";
  }
  return "";
}

function extraerSaberesPrevios(g) {
  const candidatos = [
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
          lista.push(item.descripcion || item.texto || item.tema || item.nombre || JSON.stringify(item));
        }
      }
    } else if (typeof c === "string") {
      lista.push(...c.split(/\n+|;+/).map((s) => s.trim()).filter(Boolean));
    }
  }
  return lista;
}

function extraerContinuidad(g) {
  const cont = g.continuidad_guias || g.continuidad || {};
  const anteriores = Array.isArray(cont.anteriores) ? cont.anteriores : [];
  const siguientes = Array.isArray(cont.siguientes) ? cont.siguientes : [];

  const prevConns = [];
  const nextConns = [];
  if (Array.isArray(g.conexiones)) {
    for (const c of g.conexiones) {
      const nc = c?.niveles_de_conexiones || c;
      if (Array.isArray(nc?.anteriores)) prevConns.push(...nc.anteriores);
      if (Array.isArray(nc?.siguientes)) nextConns.push(...nc.siguientes);
    }
  }
  return { anteriores, siguientes, prevConns, nextConns };
}

function renderTarjetaProgresion(item, esSiguiente = false) {
  const meta = [item.guia_id, item.grado].filter(Boolean).join(" · ");
  const titulo = item.titulo || item.titulo_guia || item.tema_destino || item.tema_origen || "Guía vinculada";
  const sub = item.tema_origen || item.tema_destino || item.tipo_relacion || item.subtema_canonico || "";
  const badgeClass = esSiguiente ? "pill-tag-amber" : "pill-tag-soft";
  return `
    <article class="progression-card">
      ${meta ? `<div class="progression-card-meta">${escaparHtml(meta)}</div>` : ""}
      <div class="progression-card-title">${escaparHtml(titulo)}</div>
      ${sub ? `<span class="${badgeClass}">${escaparHtml(sub)}</span>` : ""}
    </article>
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
    "aprendizajes", "sesiones", "adaptaciones",
  ]);

  const saberes = extraerSaberesPrevios(g);
  const { anteriores, siguientes, prevConns, nextConns } = extraerContinuidad(g);
  const listaAnterior = anteriores.length ? anteriores : prevConns;
  const listaSiguiente = siguientes.length ? siguientes : nextConns;

  const clavesYaMaquetadas = new Set([
    ...clavesConocidas,
    "continuidad",
    "continuidad_guias",
    "conexiones",
    "saberes_previos",
    "conocimientos_previos",
    "prerequisitos",
    "prerrequisitos",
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
        <h3>Ítems / Aprendizajes</h3>
        <ul class="poster-list">${aprendizajes
          .map((ap) => {
            if (typeof ap === "string") return `<li>${escaparHtml(ap)}</li>`;
            const etiqueta = [
              ap.nivel ? `${ap.nivel}` : "",
              ap.tema || ap.subtema_canonico || "",
            ]
              .filter(Boolean)
              .join(" — ");
            return `<li>${escaparHtml(etiqueta || JSON.stringify(ap))}</li>`;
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
                <label for="chk-saber-${i}">${escaparHtml(s)}</label>
              </li>`
              )
              .join("")}</ul>`
          : `<p class="placeholder-note">Sin saberes previos registrados en este JSON (maqueta lista para cuando se incorporen).</p>`
      }
    </section>
  `;

  const progresionHtml = `
    <section class="section-card" aria-label="Progresión y conexiones">
      <div class="section-card-head">
        <h3>Progresión y conexiones</h3>
      </div>
      <div class="progression-grid">
        <div class="progression-col">
          <h4>Guías / conexiones anteriores</h4>
          ${
            listaAnterior.length
              ? listaAnterior.map((it) => renderTarjetaProgresion(it, false)).join("")
              : `<p class="placeholder-note">Sin conexiones anteriores registradas.</p>`
          }
        </div>
        <div class="progression-col">
          <h4>Guías / conexiones siguientes</h4>
          ${
            listaSiguiente.length
              ? listaSiguiente.map((it) => renderTarjetaProgresion(it, true)).join("")
              : `<p class="placeholder-note">Sin conexiones siguientes registradas.</p>`
          }
        </div>
      </div>
    </section>
  `;

  return `
    <div class="detail-header">
      <div class="meta-row">
        <span class="code-pill">${escaparHtml(codigo)}</span>
        <span>${escaparHtml(g.grado || "")}</span>
        ${g.guia ? `<span>·</span><span>${escaparHtml(g.guia)}</span>` : ""}
        ${g.perfil ? `<span>·</span><span>${escaparHtml(g.perfil)}</span>` : ""}
        ${g.isbn ? `<span>· ISBN ${escaparHtml(g.isbn)}</span>` : ""}
      </div>
      <h2>${escaparHtml(titulo)}</h2>
      <div class="meta-row">${ejes.map((e) => `<span class="chip">${escaparHtml(e)}</span>`).join("")}</div>
    </div>

    <section class="section-card" aria-label="Resumen de la guía">
      <h3>Resumen de la guía</h3>
      ${
        g.resumen_de_la_guia
          ? `<p>${escaparHtml(g.resumen_de_la_guia)}</p>`
          : `<p class="placeholder-note">Resumen pendiente de incorporación en el JSON de esta guía (espacio maquetado).</p>`
      }
    </section>

    ${saberesHtml}
    ${progresionHtml}
    ${itemsAprendizajeHtml}
    ${bloqueIntro}
    ${loQueDebemos ? `<div class="section-card"><h3>Lo que debemos saber</h3><div class="callout"><p>${escaparHtml(loQueDebemos)}</p></div></div>` : ""}
    ${siSeRequiere ? `<div class="section-card"><h3>Si se requiere</h3><div class="callout callout-warn"><p>${escaparHtml(siSeRequiere)}</p></div></div>` : ""}
    ${recomendacion ? `<div class="section-card"><h3>Recomendaciones</h3><p>${escaparHtml(recomendacion)}</p></div>` : ""}
    ${
      adaptaciones.length
        ? `<div class="section-card"><h3>Adaptaciones de inclusión</h3><ul class="clean-list">${adaptaciones
            .map((a) => `<li>${formatearValorLibre(a)}</li>`)
            .join("")}</ul></div>`
        : ""
    }
    ${
      sesiones.length
        ? `<div class="section-card"><h3>Sesiones (${sesiones.length})</h3>${sesiones
            .map(
              (s, idx) => `
          <article class="session-card">
            <h4>${escaparHtml(s.sesion || s.titulo || `Sesión ${idx + 1}`)}</h4>
            ${s.resumen ? `<p>${escaparHtml(s.resumen)}</p>` : ""}
            ${s.descripcion ? `<p>${escaparHtml(s.descripcion)}</p>` : ""}
          </article>`
            )
            .join("")}</div>`
        : ""
    }
    ${bloquesExtra}
  `;
}

function renderDetalle() {
  const item = state.filtrados.find((x) => idGuia(x) === state.seleccionadoId);
  if (!item) {
    els.detalle.innerHTML =
      '<div class="empty-state"><h2>Sin selección</h2><p>Ajusta los filtros o selecciona una guía de la lista.</p></div>';
    return;
  }

  if (state.vista === "intro" || item.tipo_guia === "introductoria") {
    els.detalle.innerHTML = renderDetalleIntroductoria(item);
  } else {
    els.detalle.innerHTML = renderDetalleGuiaAula(item);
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

function actualizarModo(docente) {
  state.modoDocente = docente;
  els.btnModoDocente.classList.toggle("is-active", docente);
  els.btnModoDocente.setAttribute("aria-pressed", String(docente));
  els.btnModoLiteral.classList.toggle("is-active", !docente);
  els.btnModoLiteral.setAttribute("aria-pressed", String(!docente));
  els.indicadorModo.textContent = docente
    ? "Mostrando textos adaptados al docente"
    : "Mostrando textos literales de la guía";
  aplicarFiltros();
}

function registrarGuiaIntroductoria(obj) {
  if (!obj || typeof obj !== "object") return;
  if (Array.isArray(obj.guias_introductorias)) {
    obj.guias_introductorias.forEach(registrarGuiaIntroductoria);
    return;
  }
  if (!obj.grado) return;
  state.guiasIntro.set(obj.grado, obj);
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

async function cargarGuiasIntroductoriasIniciales() {
  const rutasEspeciales = [
    "salida_json/guias_0/index.json",
    "salida_json/guias_0/guias_introductorias.json",
    "salida_json/guias_0/guias_0.json",
  ];

  for (const ruta of rutasEspeciales) {
    try {
      const resp = await fetch(`${ruta}?t=${Date.now()}`, { cache: "no-store" });
      if (resp.ok) {
        const data = await resp.json();
        if (Array.isArray(data)) {
          for (const it of data) {
            if (typeof it === "string") {
              const r = await fetch(`salida_json/guias_0/${it}?t=${Date.now()}`, { cache: "no-store" });
              if (r.ok) registrarGuiaIntroductoria(await r.json());
            } else {
              registrarGuiaIntroductoria(it);
            }
          }
        } else {
          registrarGuiaIntroductoria(data);
        }
        if (state.guiasIntro.size > 0) {
          return state.guiasIntro.size;
        }
      }
    } catch (_e) {}
  }

  const nombresPosibles = [
    "guia_0_transicion.json",
    "guia_introductoria_transicion.json",
    "guia_introductoria_a_la_coleccion_de_transicion.json",
    ...PREFIJOS_GRADO.flatMap(([pref]) => [
      `guia_0_grado_${pref}.json`,
      `guia_0_${pref}.json`,
      `guia_introductoria_grado_${pref}.json`,
      `guia_introductoria_${pref}.json`,
      `guia_introductoria_a_la_coleccion_de_grado_${pref}.json`,
    ]),
  ];

  await Promise.all(
    nombresPosibles.map(async (nombre) => {
      try {
        const resp = await fetch(`salida_json/guias_0/${nombre}?t=${Date.now()}`, { cache: "no-store" });
        if (resp.ok) {
          registrarGuiaIntroductoria(await resp.json());
        }
      } catch (_e) {}
    })
  );

  return state.guiasIntro.size;
}

async function iniciar() {
  const [fuenteGuias, numIntro] = await Promise.all([
    cargarGuiasAulaIniciales(),
    cargarGuiasIntroductoriasIniciales(),
  ]);

  if (fuenteGuias || numIntro > 0) {
    els.estadoFuentes.textContent = `Cargado: ${state.guias.length} Guías de Aula · ${numIntro} Guías Introductorias`;
    poblarFiltros();
    aplicarFiltros();
  } else {
    els.contador.textContent = "Sin datos cargados";
    els.estadoFuentes.textContent = "Asegúrate de servir la app con un servidor HTTP local (python3 -m http.server 8000)";
    els.detalle.innerHTML = `
      <div class="empty-state">
        <h2>No se encontraron JSON en salida_json/</h2>
        <p>Sirve el directorio del proyecto con <code>python3 -m http.server 8000</code> para cargar automáticamente las Guías de Aula y las Guías Introductorias.</p>
      </div>
    `;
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

els.btnModoDocente.addEventListener("click", () => actualizarModo(true));
els.btnModoLiteral.addEventListener("click", () => actualizarModo(false));

els.lista.addEventListener("click", (ev) => {
  const btn = ev.target.closest(".guide-item");
  if (!btn) return;
  state.seleccionadoId = btn.dataset.id;
  renderLista();
  renderDetalle();
});

els.detalle.addEventListener("click", (ev) => {
  const btnCopySaberes = ev.target.closest("#btn-copiar-saberes");
  if (btnCopySaberes) {
    const texto = btnCopySaberes.dataset.checklist || "";
    if (texto && navigator.clipboard) {
      navigator.clipboard.writeText(texto).then(() => {
        const prev = btnCopySaberes.textContent;
        btnCopySaberes.textContent = "¡Copiado!";
        setTimeout(() => { btnCopySaberes.textContent = prev; }, 1400);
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
    const destino = state.guias.find(
      (g) => (g.guia_id || g.codigo_progresion) === btnJump.dataset.jumpGuide
    );
    if (destino) {
      els.filtroTexto.value = "";
      els.filtroGrado.value = "";
      els.filtroEje.value = "";
      state.seleccionadoId = idGuia(destino);
      cambiarVista("guias");
    }
  }
});

iniciar();
