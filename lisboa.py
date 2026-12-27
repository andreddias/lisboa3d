"""Lisboa 3D: descarrega edifícios e ruas (uma vez) e abre no browser.
Pôr esta pasta dentro de C:\\lisboa e correr:  python lisboa.py
"""
import functools, http.server, json, math, os, random, shutil, sys, time, urllib.parse, urllib.request, webbrowser

AQUI = os.path.dirname(os.path.abspath(__file__))
DADOS = os.path.join(AQUI, "dados")
URL = "https://overpass-api.de/api/interpreter"
SUL, OESTE, NORTE, ESTE, N = 38.657, -9.258, 38.807, -9.068, 8
LARGURA = {"motorway": 18, "trunk": 16, "primary": 14, "secondary": 11, "tertiary": 9,
           "residential": 7, "unclassified": 7, "living_street": 6, "pedestrian": 8}

def mundo(lat, lon):
    """lat/lon -> metros EPSG:3763 centrados no mapa."""
    a, f = 6378137, 1 / 298.257222101
    lat0, lon0 = math.radians(39.66825833333333), math.radians(-8.133108333333334)
    e2 = f * (2 - f); ep2 = e2 / (1 - e2)
    p = math.radians(lat); s, c, t = math.sin(p), math.cos(p), math.tan(p) ** 2
    C, A = ep2 * c * c, (math.radians(lon) - lon0) * c
    nu = a / math.sqrt(1 - e2 * s * s)
    M = lambda q: a * ((1 - e2/4 - 3*e2**2/64 - 5*e2**3/256) * q - (3*e2/8 + 3*e2**2/32 + 45*e2**3/1024) * math.sin(2*q)
                       + (15*e2**2/256 + 45*e2**3/1024) * math.sin(4*q) - (35*e2**3/3072) * math.sin(6*q))
    E = nu * (A + (1-t+C) * A**3/6 + (5-18*t+t*t+72*C-58*ep2) * A**5/120)
    No = M(p) - M(lat0) + nu * math.tan(p) * (A*A/2 + (5-t+9*C+4*C*C) * A**4/24 + (61-58*t+t*t+600*C-330*ep2) * A**6/720)
    return round(E + 89408, 1), round(No + 103608, 1)

def altura(tags, ident):
    for chave, fator in (("height", 1.0), ("building:levels", 3.2)):
        try:
            return min(200.0, max(3.0, float(tags[chave].split()[0].replace(",", ".")) * fator + (1.5 if fator > 1 else 0)))
        except (KeyError, ValueError, IndexError):
            pass
    r = random.Random(ident)
    if tags.get("building") in ("garage", "shed", "roof", "kiosk"):
        return 3.5
    return round(r.uniform(8, 17), 1)          # sem dados: estimativa

def converter(elementos, vistos, mosaicos):
    for el in elementos:
        chave = (el["type"], el["id"])
        if chave in vistos:
            continue
        vistos.add(chave)
        tags = el.get("tags", {})
        linhas = [el["geometry"]] if "geometry" in el else [m["geometry"] for m in el.get("members", [])
                  if m.get("role") == "outer" and "geometry" in m]
        for g in linhas:
            pts = [mundo(q["lat"], q["lon"]) for q in g]
            x, y = pts[0]
            if not (-8192 <= x < 8192 and -8192 <= y < 8192):
                continue
            t = mosaicos.setdefault((int((x + 8192) // 1024), int((y + 8192) // 1024)), {"b": [], "r": []})
            if "building" in tags:
                if len(pts) >= 4 and pts[0] == pts[-1]:
                    t["b"].append([altura(tags, el["id"])] + [v for p in pts[:-1] for v in p])
            elif tags.get("highway") in LARGURA and len(pts) > 1:
                t["r"].append([LARGURA[tags["highway"]]] + [v for p in pts for v in p])

def pedir(bbox):
    vias = "|".join(LARGURA)
    q = (f'[out:json][timeout:180][bbox:{bbox}];(way["building"];relation["building"];'
         f'way["highway"~"^({vias})$"];);out geom;')
    req = urllib.request.Request(URL, urllib.parse.urlencode({"data": q}).encode(), {"User-Agent": "lisboa3d/1.0"})
    for tentativa in range(5):
        try:
            with urllib.request.urlopen(req, timeout=240) as r:
                return json.load(r)["elements"]
        except Exception as e:
            print("  falhou:", e, "- nova tentativa em", 20 * (tentativa + 1), "s")
            time.sleep(20 * (tentativa + 1))
    sys.exit("O servidor não respondeu. Corre outra vez mais tarde: continua onde parou.")

def preparar():
    os.makedirs(DADOS, exist_ok=True)
    # Os horários e percursos GTFS são atualizados automaticamente (cache de 24 h).
    try:
        from transportes import importar
        importar()
    except Exception as e:
        print("Aviso: não foi possível atualizar os transportes:", e)
    for nome in ("heightmap.r16", "splat.png"):
        destino = os.path.join(DADOS, nome)
        if not os.path.exists(destino):
            origem = os.path.join(AQUI, "..", nome)
            if not os.path.exists(origem):
                sys.exit(f"Falta {nome} na pasta acima desta (C:\\lisboa).")
            shutil.copy(origem, destino)
    if os.path.exists(os.path.join(DADOS, "pronto")):
        return
    vistos, mosaicos = set(), {}
    for i in range(N):
        for j in range(N):
            cache = os.path.join(DADOS, f"osm_{i}_{j}.json")
            if os.path.exists(cache):
                with open(cache, encoding="utf-8") as f:
                    el = json.load(f)
            else:
                dy, dx = (NORTE - SUL) / N, (ESTE - OESTE) / N
                print(f"A descarregar zona {i * N + j + 1} de {N * N}")
                el = pedir(f"{SUL+i*dy:.5f},{OESTE+j*dx:.5f},{SUL+(i+1)*dy:.5f},{OESTE+(j+1)*dx:.5f}")
                with open(cache, "w", encoding="utf-8") as f:
                    json.dump(el, f)
                time.sleep(3)
            converter(el, vistos, mosaicos)
    for (a, b), t in mosaicos.items():
        with open(os.path.join(DADOS, f"m_{a}_{b}.json"), "w") as f:
            json.dump(t, f, separators=(",", ":"))
    with open(os.path.join(DADOS, "mosaicos.json"), "w") as f:
        json.dump(sorted(f"{a}_{b}" for a, b in mosaicos), f, separators=(",", ":"))
    print("Edifícios:", sum(len(t["b"]) for t in mosaicos.values()))
    open(os.path.join(DADOS, "pronto"), "w").close()

if __name__ == "__main__":
    preparar()
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=AQUI)
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 8000), h)
    print("Aberto em http://localhost:8000  (Ctrl+C para parar)")
    webbrowser.open("http://localhost:8000")
    s.serve_forever()
