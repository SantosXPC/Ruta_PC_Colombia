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

const state = {
  guias: [],
  filtradas: [],
  seleccionadaId: null,
  modoDocente: true,
};

const els = {
  filtroTexto: document.getElementById("filtro-texto"),
  filtroGrado: document.getElementById("filtro-grado"),
  filtroEje: document.getElementById("filtro-eje"),
  btnLimpiar: document.getElementById("btn-limpiar"),
  btnModoDocente: document.getElementById("btn-modo-docente"),
  btnModoLiteral: document.getElementById("btn-modo-literal"),
  indicadorModo: document.getElementById("indicador-modo"),
  contador: document.getElementById("contador-resultados"),
  lista: document.getElementById("lista-guias"),
  detalle: document.getElementById("detalle-guia"),
  inputArchivo: document.getElementById("cargar-json-local"),
};

function idUnicoGuia(guia) {
  return `${guia.codigo_progresion || ""}_${guia.perfil || ""}`;
}

function claveOrdenCodigo(codigo) {
  const texto = String(codigo || "");
  const partes = texto.split(".");
  const grado = partes[0] === "T" ? 0 : parseInt(partes[0], 10);
  const num = parseInt(partes[1], 10);
  return [Number.isNaN(grado) ? 99 : grado, Number.isNaN(num) ? 99 : num];
}

function compararGuias(a, b) {
  const [ga, na] = claveOrdenCodigo(a.codigo_progresion);
  const [gb, nb] = claveOrdenCodigo(b.codigo_progresion);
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

function ejesDeGuia(guia) {
  const progEjes = guia.progresion_aprendizajes?.ejes_tematicos || [];
  const idEjes = guia.identificacion_de_los_aprendizajes || [];
  return [...new Set([...progEjes, ...idEjes].filter(Boolean))];
}

function obtenerTextoCampo(guia, campoBase) {
  const modificado = guia[`${campoBase}_modificado`];
  const literal = guia[campoBase];
  if (state.modoDocente) {
    return (modificado && modificado.trim()) || literal || "";
  }
  return literal || "";
}

function poblarFiltros() {
  const gradosPresentes = [...new Set(state.guias.map((g) => g.grado).filter(Boolean))];
  gradosPresentes.sort((a, b) => {
    const ia = ORDEN_GRADOS.indexOf(a);
    const ib = ORDEN_GRADOS.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

  els.filtroGrado.innerHTML = '<option value="">Todos los grados</option>';
  for (const grado of gradosPresentes) {
    const opt = document.createElement("option");
    opt.value = grado;
    opt.textContent = grado;
    els.filtroGrado.appendChild(opt);
  }

  const ejesPresentes = [
    ...new Set(state.guias.flatMap((g) => ejesDeGuia(g))),
  ].sort((a, b) => a.localeCompare(b, "es"));

  els.filtroEje.innerHTML = '<option value="">Todos los ejes</option>';
  for (const eje of ejesPresentes) {
    const opt = document.createElement("option");
    opt.value = eje;
    opt.textContent = eje;
    els.filtroEje.appendChild(opt);
  }
}

function aplicarFiltros() {
  const consulta = els.filtroTexto.value.trim().toLowerCase();
  const gradoSel = els.filtroGrado.value;
  const ejeSel = els.filtroEje.value;

  state.filtradas = state.guias.filter((g) => {
    if (gradoSel && g.grado !== gradoSel) return false;
    if (ejeSel && !ejesDeGuia(g).includes(ejeSel)) return false;
    if (!consulta) return true;

    const bolsa = [
      g.codigo_progresion,
      g.grado,
      g.guia,
      g.perfil,
      g.tema_progresion,
      g.resumen_de_la_guia,
      obtenerTextoCampo(g, "lo_que_debemos_saber"),
      obtenerTextoCampo(g, "si_se_requiere"),
      obtenerTextoCampo(g, "recomendacion"),
      ...(g.secuencia_de_la_guia || []),
      ...(g.progresion_aprendizajes?.items_literales_poster || []),
      ...ejesDeGuia(g),
    ]
      .join(" ")
      .toLowerCase();

    return bolsa.includes(consulta);
  });

  els.contador.textContent = `${state.filtradas.length} de ${state.guias.length} guías`;

  if (
    state.filtradas.length > 0 &&
    !state.filtradas.some((g) => idUnicoGuia(g) === state.seleccionadaId)
  ) {
    state.seleccionadaId = idUnicoGuia(state.filtradas[0]);
  } else if (state.filtradas.length === 0) {
    state.seleccionadaId = null;
  }

  renderLista();
  renderDetalle();
}

function renderLista() {
  if (state.filtradas.length === 0) {
    els.lista.innerHTML =
      '<li class="empty-state"><p>No hay guías que coincidan con el filtro actual.</p></li>';
    return;
  }

  els.lista.innerHTML = state.filtradas
    .map((g) => {
      const id = idUnicoGuia(g);
      const selected = id === state.seleccionadaId ? "is-selected" : "";
      const ejePrincipal = (g.progresion_aprendizajes?.ejes_tematicos || [])[0] || "";
      return `
        <li>
          <button type="button" class="guide-item ${selected}" data-id="${escaparHtml(id)}">
            <div class="guide-item-top">
              <span class="code-pill">${escaparHtml(g.codigo_progresion)}</span>
              <span class="profile-tag">${escaparHtml(g.perfil)}</span>
            </div>
            <p class="guide-item-title">${escaparHtml(g.tema_progresion || g.guia)}</p>
            <div class="guide-item-meta">${escaparHtml(g.grado)} · ${escaparHtml(ejePrincipal)}</div>
          </button>
        </li>
      `;
    })
    .join("");
}

function renderConexiones(lista, campoDestino) {
  if (!lista || lista.length === 0) {
    return "<p>Sin conexiones registradas.</p>";
  }
  return lista
    .map((conn) => {
      if (conn.codigo_tema) {
        return `<button type="button" class="chip chip-link" data-jump-code="${escaparHtml(conn.codigo_tema)}">${escaparHtml(conn.codigo_tema)}</button>`;
      }
      const texto = conn.strand || conn[campoDestino] || "";
      return `<span class="chip">${escaparHtml(texto)}</span>`;
    })
    .join(" ");
}

function renderMateriales(mat) {
  const docente = mat?.material_docente || [];
  const grupo = mat?.material_por_grupo || [];
  const estudiante = mat?.material_por_estudiante || [];

  const renderCol = (titulo, items) => {
    const cuerpo = items.length
      ? `<ul class="clean-list">${items.map((x) => `<li>${escaparHtml(x)}</li>`).join("")}</ul>`
      : "<span>—</span>";
    return `<div class="materials-box"><strong>${titulo}</strong>${cuerpo}</div>`;
  };

  return `
    <div class="materials-grid">
      ${renderCol("Docente", docente)}
      ${renderCol("Por grupo", grupo)}
      ${renderCol("Por estudiante", estudiante)}
    </div>
  `;
}

function renderDetalle() {
  const g = state.guias.find((item) => idUnicoGuia(item) === state.seleccionadaId);
  if (!g) {
    els.detalle.innerHTML =
      '<div class="empty-state"><h2>Sin selección</h2><p>Ajusta los filtros o selecciona una guía de la lista.</p></div>';
    return;
  }

  const prog = g.progresion_aprendizajes || {};
  const ejes = prog.ejes_tematicos || [];
  const itemsPoster = prog.items_literales_poster || [];
  const secuencia = g.secuencia_de_la_guia || [];
  const sesiones = g.sesiones || [];
  const adaptaciones = g.adaptaciones || [];

  const loQueDebemos = obtenerTextoCampo(g, "lo_que_debemos_saber");
  const siSeRequiere = obtenerTextoCampo(g, "si_se_requiere");
  const recomendacion = obtenerTextoCampo(g, "recomendacion");

  els.detalle.innerHTML = `
    <div class="detail-header">
      <div class="meta-row">
        <span class="code-pill">${escaparHtml(g.codigo_progresion)}</span>
        <span>${escaparHtml(g.grado)}</span>
        <span>·</span>
        <span>${escaparHtml(g.guia)}</span>
        <span>·</span>
        <span>${escaparHtml(g.perfil)}</span>
        ${g.isbn ? `<span>· ISBN ${escaparHtml(g.isbn)}</span>` : ""}
      </div>
      <h2>${escaparHtml(g.tema_progresion)}</h2>
      <div class="meta-row">
        ${ejes.map((e) => `<span class="chip">${escaparHtml(e)}</span>`).join("")}
      </div>
    </div>

    ${
      g.resumen_de_la_guia
        ? `<div class="block"><h3>Resumen de la guía</h3><p>${escaparHtml(g.resumen_de_la_guia)}</p></div>`
        : ""
    }

    <div class="block">
      <h3>Progresión y conexiones</h3>
      <div class="conn-grid">
        <div class="conn-box">
          <h4>Niveles prelativos (antes)</h4>
          <div class="meta-row">${renderConexiones(prog.niveles_prelativos, "tipo_origen")}</div>
        </div>
        <div class="conn-box">
          <h4>Niveles superlativos (después)</h4>
          <div class="meta-row">${renderConexiones(prog.niveles_superlativos, "tipo_destino")}</div>
        </div>
      </div>
      ${
        itemsPoster.length
          ? `<div style="margin-top:10px"><strong>Ítems del póster:</strong><ul class="clean-list">${itemsPoster
              .map((it) => `<li>${escaparHtml(it)}</li>`)
              .join("")}</ul></div>`
          : ""
      }
    </div>

    ${
      secuencia.length
        ? `<div class="block"><h3>Secuencia de la guía</h3><ol class="clean-list">${secuencia
            .map((paso) => `<li>${escaparHtml(paso)}</li>`)
            .join("")}</ol></div>`
        : ""
    }

    ${
      loQueDebemos
        ? `<div class="block"><h3>Lo que debemos saber</h3><div class="callout"><p>${escaparHtml(loQueDebemos)}</p></div></div>`
        : ""
    }

    ${
      siSeRequiere
        ? `<div class="block"><h3>Si se requiere</h3><div class="callout callout-warn"><p>${escaparHtml(siSeRequiere)}</p></div></div>`
        : ""
    }

    ${
      recomendacion
        ? `<div class="block"><h3>Recomendaciones</h3><p>${escaparHtml(recomendacion)}</p></div>`
        : ""
    }

    ${
      adaptaciones.length
        ? `<div class="block"><h3>Adaptaciones de inclusión</h3><ul class="clean-list">${adaptaciones
            .map((ad) => `<li>${escaparHtml(ad)}</li>`)
            .join("")}</ul></div>`
        : ""
    }

    ${
      sesiones.length
        ? `<div class="block"><h3>Sesiones (${sesiones.length})</h3>${sesiones
            .map(
              (s) => `
          <article class="session-card">
            <h4>${escaparHtml(s.sesion)}</h4>
            ${s.resumen ? `<p>${escaparHtml(s.resumen)}</p>` : ""}
            ${
              (s.aprendizajes_esperados || []).length
                ? `<ul class="clean-list" style="margin-top:6px">${s.aprendizajes_esperados
                    .map((ap) => `<li>${escaparHtml(ap)}</li>`)
                    .join("")}</ul>`
                : ""
            }
            ${renderMateriales(s.material_para_la_sesion)}
          </article>
        `
            )
            .join("")}</div>`
        : ""
    }
  `;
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

function cargarDatos(registros) {
  if (!Array.isArray(registros)) {
    throw new Error("El archivo JSON debe contener un arreglo de guías.");
  }
  state.guias = [...registros].sort(compararGuias);
  poblarFiltros();
  aplicarFiltros();
}

async function iniciar() {
  try {
    const resp = await fetch("salida_json/data/pensamiento_computacional.json");
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const datos = await resp.json();
    cargarDatos(datos);
  } catch (_err) {
    els.contador.textContent = "Sin datos cargados";
    els.detalle.innerHTML = `
      <div class="empty-state">
        <h2>Carga tus datos curriculares</h2>
        <p>Sirve esta carpeta junto a <code>data/pensamiento_computacional.json</code> (por ejemplo con <code>python3 -m http.server 8000</code>) o usa el enlace inferior <strong>Cargar otro archivo JSON</strong>.</p>
      </div>
    `;
  }
}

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
  state.seleccionadaId = btn.dataset.id;
  renderLista();
  renderDetalle();
});

els.detalle.addEventListener("click", (ev) => {
  const jump = ev.target.closest("[data-jump-code]");
  if (!jump) return;
  const destino = state.guias.find(
    (g) => g.codigo_progresion === jump.dataset.jumpCode
  );
  if (!destino) return;
  els.filtroTexto.value = "";
  els.filtroGrado.value = "";
  els.filtroEje.value = "";
  state.seleccionadaId = idUnicoGuia(destino);
  aplicarFiltros();
});

els.inputArchivo.addEventListener("change", async (ev) => {
  const file = ev.target.files?.[0];
  if (!file) return;
  try {
    const contenido = JSON.parse(await file.text());
    cargarDatos(contenido);
  } catch (err) {
    els.contador.textContent = `Error al leer JSON: ${err.message}`;
  }
});

iniciar();
