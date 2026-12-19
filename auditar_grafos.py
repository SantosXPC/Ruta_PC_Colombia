import json
import re
from collections import defaultdict, deque
from pathlib import Path

BASE = Path("salida_json/grafos")
idx_path = BASE / "indice_grafos_guias.json"
indice = json.loads(idx_path.read_text(encoding="utf-8"))

rutas = {}
nodos_por_ruta = {}
grado_num = lambda g: -1 if "transici" in str(g).lower() else int(m.group(1)) if (m := re.search(r"(\d+)", str(g))) else 99

for p in sorted(BASE.glob("ruta_*.json")):
    data = json.loads(p.read_text(encoding="utf-8"))
    rid = data.get("id") or p.stem
    rutas[rid] = data
    nodos_por_ruta[rid] = {n["id"]: n for n in data.get("nodos", [])}

    nodos = data.get("nodos", [])
    aristas = data.get("aristas", [])
    ids = {n["id"] for n in nodos}

    if data.get("total_guias") != len(nodos):
        print(f"[TOTAL] {rid}: total_guias={data.get('total_guias')} != len(nodos)={len(nodos)}")

    # Typos obvios y aristas inválidas / duplicadas
    vistas = set()
    adj = defaultdict(list)
    indeg = defaultdict(int)
    for n in nodos:
        etq = n.get("etiqueta_grafo", "")
        if re.search(r"[a-z]\d[a-z]", etq):
            print(f"[TYPO] {rid} {n['id']}: {etq}")

    for a in aristas:
        u, v = a.get("from"), a.get("to")
        if u not in ids or v not in ids:
            print(f"[ARISTA_ROTA] {rid}: {u} -> {v}")
            continue
        if u == v or (u, v) in vistas:
            print(f"[ARISTA_DUP_O_LOOP] {rid}: {u} -> {v}")
        vistas.add((u, v))
        adj[u].append(v)
        indeg[v] += 1

        gu, gv = grado_num(nodos_por_ruta[rid][u].get("grado")), grado_num(nodos_por_ruta[rid][v].get("grado"))
        if gv < gu:
            print(f"[GRADO_BAJA] {rid}: {u} ({gu}) -> {v} ({gv})")

    # Detección de ciclos (Kahn)
    q = deque([nid for nid in ids if indeg[nid] == 0])
    visitados = 0
    while q:
        u = q.popleft()
        visitados += 1
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    if visitados != len(ids):
        print(f"[CICLO] {rid}: visitados {visitados}/{len(ids)}")

# Cruce con indice_grafos_guias.json
mapa_inv = defaultdict(set)
for rid, nmap in nodos_por_ruta.items():
    for nid in nmap:
        mapa_inv[nid].add(rid)

for guia, r_list in indice.items():
    esperado = set(r_list)
    real = mapa_inv.get(guia, set())
    if esperado != real:
        print(f"[INDICE_DIFF] {guia}: indice={sorted(esperado)} vs grafos={sorted(real)}")

hubs = {g: sorted(rs) for g, rs in mapa_inv.items() if len(rs) >= 3}
print(f"\nGuías en 3+ rutas ({len(hubs)}):", hubs)
