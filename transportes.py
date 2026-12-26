"""Importa redes GTFS atuais de Lisboa para o mapa Lisboa 3D.

Os ficheiros GTFS são descarregados automaticamente e guardados em dados/cache.
O resultado simplificado é dados/transportes.json (WGS84 convertido para o
mesmo sistema métrico local usado por lisboa.py).
"""
import csv
import datetime as dt
from concurrent.futures import ThreadPoolExecutor, as_completed
import io
import json
import os
import time
import urllib.request
import zipfile

DADOS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "dados")
CACHE = os.path.join(DADOS, "cache")
SUL, OESTE, NORTE, ESTE = 38.657, -9.258, 38.807, -9.068
FONTES = {
    "Carris": ("https://gateway.carris.pt/gateway/gtfs/api/v2.11/GTFS", "carris.zip"),
    "Metro de Lisboa": ("https://www.metrolisboa.pt/google_transit/googleTransit.zip", "metro.zip"),
    "CP": ("https://publico.cp.pt/gtfs/gtfs.zip", "cp.zip"),
    "Fertagus": ("https://www.fertagus.pt/GTFSTMLzip/Fertagus_GTFS.zip", "fertagus.zip"),
    "Carris Metropolitana": ("https://api.carrismetropolitana.pt/gtfs", "cmetropolitana.zip"),
}
CORES = {"bus": "e6b422", "tram": "d94b35", "metro": "e34b9b", "train": "3c6f9e"}

def mundo(lat, lon):
    a, f = 6378137, 1 / 298.257222101
    import math
    lat0, lon0 = math.radians(39.66825833333333), math.radians(-8.133108333333334)
    e2 = f * (2 - f); ep2 = e2 / (1 - e2)
    p = math.radians(lat); s, c, t = math.sin(p), math.cos(p), math.tan(p) ** 2
    C, A = ep2 * c * c, (math.radians(lon) - lon0) * c
    nu = a / math.sqrt(1 - e2 * s * s)
    def M(q):
        return a * ((1-e2/4-3*e2**2/64-5*e2**3/256)*q
            -(3*e2/8+3*e2**2/32+45*e2**3/1024)*math.sin(2*q)
            +(15*e2**2/256+45*e2**3/1024)*math.sin(4*q)
            -(35*e2**3/3072)*math.sin(6*q))
    east = nu * (A + (1-t+C)*A**3/6 + (5-18*t+t*t+72*C-58*ep2)*A**5/120)
    north = M(p)-M(lat0)+nu*math.tan(p)*(A*A/2+(5-t+9*C+4*C*C)*A**4/24+(61-58*t+t*t+600*C-330*ep2)*A**6/720)
    return round(east + 89408, 1), round(north + 103608, 1)

def dentro(lat, lon):
    return SUL <= lat <= NORTE and OESTE <= lon <= ESTE

def validar_saida(dados):
    """Impede publicar uma rede GTFS vazia, malformada ou fora da área do mapa."""
    import math
    rotas = dados.get("routes") or []
    paragens = dados.get("stops") or []
    if not rotas or not paragens:
        raise ValueError("A rede precisa de conter pelo menos um percurso e uma paragem.")
    modos = {"bus", "tram", "metro", "train"}
    for i, rota in enumerate(rotas):
        shape = rota.get("shape") or []
        if rota.get("mode") not in modos or len(shape) < 2:
            raise ValueError(f"Percurso GTFS inválido na posição {i}.")
        for ponto in shape:
            if (not isinstance(ponto, (list, tuple)) or len(ponto) != 2
                    or not all(math.isfinite(float(v)) for v in ponto)
                    or not all(-10000 <= float(v) <= 10000 for v in ponto)):
                raise ValueError(f"Coordenada inválida no percurso GTFS {i}.")
    for i, paragem in enumerate(paragens):
        try:
            x, y = float(paragem["x"]), float(paragem["y"])
        except (KeyError, TypeError, ValueError):
            raise ValueError(f"Paragem GTFS inválida na posição {i}.")
        if not math.isfinite(x) or not math.isfinite(y) or not (-10000 <= x <= 10000 and -10000 <= y <= 10000):
            raise ValueError(f"Coordenada inválida na paragem GTFS {i}.")
    return True

def baixar(nome, url, caminho):
    os.makedirs(CACHE, exist_ok=True)
    if os.path.exists(caminho) and time.time() - os.path.getmtime(caminho) < 86400:
        return caminho
    req = urllib.request.Request(url, headers={"User-Agent": "Lisboa3D/1.0 (GTFS open-data import)"})
    with urllib.request.urlopen(req, timeout=60) as r:
        conteudo = r.read()
    if not conteudo.startswith(b"PK"):
        raise ValueError("A fonte não devolveu um ZIP GTFS válido.")
    tmp = caminho + ".tmp"
    with open(tmp, "wb") as f:
        f.write(conteudo)
    os.replace(tmp, caminho)
    return caminho

def tabela(z, nome):
    try:
        raw = z.read(nome)
    except KeyError:
        return []
    texto = raw.decode("utf-8-sig", errors="replace")
    return list(csv.DictReader(io.StringIO(texto)))

def linhas(z, nome):
    """Lê tabelas GTFS grandes em streaming para evitar listas enormes em memória."""
    try:
        ficheiro = z.open(nome)
    except KeyError:
        return
    with ficheiro, io.TextIOWrapper(ficheiro, encoding="utf-8-sig", errors="replace", newline="") as texto:
        yield from csv.DictReader(texto)

def formas_relevantes(z, ids):
    """Lê apenas shapes referenciadas por viagens das rotas que vamos mostrar."""
    pretendidas = set(ids)
    formas = {}
    if not pretendidas:
        return formas
    for ponto in linhas(z, "shapes.txt"):
        sid = ponto.get("shape_id", "")
        if sid not in pretendidas:
            continue
        try:
            lat, lon = float(ponto["shape_pt_lat"]), float(ponto["shape_pt_lon"])
            seq = int(ponto.get("shape_pt_sequence") or 0)
        except (KeyError, TypeError, ValueError):
            continue
        formas.setdefault(sid, []).append((seq, lat, lon))
    return formas


def modo_gtfs(valor):
    """Normaliza route_type GTFS standard e os códigos alargados TPEG."""
    try:
        n = int(valor)
    except (TypeError, ValueError):
        return None
    if n == 0 or 900 <= n <= 999:
        return "tram"
    if n == 1 or 400 <= n <= 499:
        return "metro"
    if n == 2 or 100 <= n <= 199 or 300 <= n <= 399:
        return "train"
    if n == 3 or 200 <= n <= 299 or 700 <= n <= 899:
        return "bus"
    return None

def partidas_por_hora(passagens, viagem_rota):
    """Conta partidas por hora (0-23) de cada rota, pela primeira paragem de cada viagem."""
    primeiras = {}
    for p in passagens:
        tid = p.get("trip_id", "")
        if tid not in viagem_rota:
            continue
        try:
            seq = int(p.get("stop_sequence") or 0)
            hora = int((p.get("departure_time") or p.get("arrival_time") or "").split(":")[0]) % 24
        except ValueError:
            continue
        if tid not in primeiras or seq < primeiras[tid][0]:
            primeiras[tid] = (seq, hora)
    horas = {}
    for tid, (_, hora) in primeiras.items():
        horas.setdefault(viagem_rota[tid], [0] * 24)[hora] += 1
    return horas


def servicos_ativos(calendario, excecoes, data):
    """Serviços em vigor numa data, com calendar.txt, calendar_dates.txt ou ambos."""
    hoje = data.strftime("%Y%m%d")
    dia = ("monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday")[data.weekday()]
    ativos = {c["service_id"] for c in calendario
              if c.get("start_date", "0") <= hoje <= c.get("end_date", "0") and c.get(dia) == "1"}
    for ex in excecoes:
        if ex.get("date") == hoje:
            if ex.get("exception_type") == "1":
                ativos.add(ex.get("service_id"))
            elif ex.get("exception_type") == "2":
                ativos.discard(ex.get("service_id"))
    return ativos


def importar():
    os.makedirs(DADOS, exist_ok=True)
    saida = {"generated": dt.datetime.now(dt.timezone.utc).isoformat(), "sources": [], "routes": [], "stops": []}
    chaves_paragem = set()
    avisos = []

    # Descarrega os feeds em paralelo para que uma fonte lenta não bloqueie
    # todas as restantes. Cada fonte tem timeout limitado e pode usar cache.
    falhas_download = {}
    with ThreadPoolExecutor(max_workers=len(FONTES)) as executor:
        tarefas = {
            executor.submit(baixar, operador, url, os.path.join(CACHE, ficheiro)): operador
            for operador, (url, ficheiro) in FONTES.items()
        }
        for tarefa in as_completed(tarefas):
            operador = tarefas[tarefa]
            try:
                tarefa.result()
                print("Feed descarregado:", operador, flush=True)
            except Exception as erro:
                falhas_download[operador] = erro
                print("Falha ao descarregar:", operador, erro, flush=True)

    for operador, (url, ficheiro) in FONTES.items():
        caminho = os.path.join(CACHE, ficheiro)
        try:
            if operador in falhas_download:
                if not os.path.exists(caminho):
                    raise falhas_download[operador]
                print("A usar cache GTFS anterior:", operador, flush=True)
            with zipfile.ZipFile(caminho) as z:
                rotas = {}
                for r in tabela(z, "routes.txt"):
                    modo = modo_gtfs(r.get("route_type"))
                    if modo:
                        rotas[r.get("route_id", "")] = {
                            "mode": modo, "short": r.get("route_short_name") or "",
                            "name": r.get("route_long_name") or r.get("route_short_name") or operador,
                            "color": (r.get("route_color") or CORES[modo]).replace("#", ""),
                            "agency": operador,
                        }
                if not rotas:
                    raise ValueError("O GTFS não contém tipos de transporte standard (0–3).")
                shape_por_rota = {}
                viagens = tabela(z, "trips.txt")
                calendario = tabela(z, "calendar.txt")
                excecoes = tabela(z, "calendar_dates.txt")
                if calendario or excecoes:
                    ativos = servicos_ativos(calendario, excecoes, dt.date.today())
                    viagens = [v for v in viagens if v.get("service_id") in ativos]
                    if not viagens:
                        raise ValueError("O GTFS não indica viagens em serviço para a data atual.")
                modos_viagem = {trip.get("trip_id", ""): rotas[trip.get("route_id", "")]["mode"]
                    for trip in viagens if trip.get("route_id", "") in rotas}
                viagens_por_rota = {}
                for trip in viagens:
                    rid = trip.get("route_id", "")
                    if rid in rotas:
                        viagens_por_rota[rid] = viagens_por_rota.get(rid, 0) + 1
                for rid, info in rotas.items():
                    info["trips_per_day"] = viagens_por_rota.get(rid, 0)
                modos_paragem = {}
                viagem_rota = {t.get("trip_id", ""): t.get("route_id", "")
                               for t in viagens if t.get("route_id", "") in rotas}

                def passagens():
                    for passagem in linhas(z, "stop_times.txt"):
                        modo = modos_viagem.get(passagem.get("trip_id", ""))
                        if modo:
                            modos_paragem.setdefault(passagem.get("stop_id", ""), set()).add(modo)
                        yield passagem

                horas = partidas_por_hora(passagens(), viagem_rota)
                for rid, info in rotas.items():
                    info["hours"] = horas.get(rid, [0] * 24)
                for trip in viagens:
                    rid = trip.get("route_id", "")
                    sid = trip.get("shape_id", "")
                    if rid in rotas and sid:
                        key = (rid, trip.get("direction_id", "0"))
                        shape_por_rota.setdefault(key, sid)
                # O feed metropolitano contém muitas formas fora da área do mapa.
                # Guardar todas as shapes em memória anulava o benefício do streaming.
                ids_forma = {sid for sid in shape_por_rota.values()}
                formas = formas_relevantes(z, ids_forma)
                print(
                    f"{operador}: {len(formas)} formas referenciadas de "
                    f"{len(ids_forma)} necessárias.",
                    flush=True,
                )
                for (rid, direcao), sid in shape_por_rota.items():
                    info = rotas[rid]
                    pts = sorted(formas.get(sid, []))
                    # Mantém troços contíguos dentro da área coberta pelo mapa.
                    trocos, atual = [], []
                    for _, lat, lon in pts:
                        if dentro(lat, lon):
                            x, y = mundo(lat, lon)
                            atual.append([x, y])
                        else:
                            if len(atual) > 1:
                                trocos.append(atual)
                            atual = []
                    if len(atual) > 1:
                        trocos.append(atual)
                    for n, linha in enumerate(trocos):
                        if len(linha) < 2:
                            continue
                        # Reduz pontos muito próximos para manter o ficheiro leve.
                        reduzida = [linha[0]]
                        for p in linha[1:]:
                            q = reduzida[-1]
                            if (p[0]-q[0])**2 + (p[1]-q[1])**2 >= 16:
                                reduzida.append(p)
                        if len(reduzida) > 1:
                            saida["routes"].append({**info, "id": rid, "direction": direcao, "shape": reduzida})
                # Paragens: conserva apenas pontos da área e elimina duplicados por operador/código.
                for stop in tabela(z, "stops.txt"):
                    try:
                        lat, lon = float(stop["stop_lat"]), float(stop["stop_lon"])
                    except (KeyError, ValueError):
                        continue
                    if not dentro(lat, lon):
                        continue
                    x, y = mundo(lat, lon)
                    sid = stop.get("stop_id", "")
                    modos = modos_paragem.get(sid, set())
                    if modos_paragem and not modos:
                        continue
                    nome = stop.get("stop_name") or sid or operador
                    chave = (operador, sid or nome, round(x), round(y))
                    if chave in chaves_paragem:
                        continue
                    chaves_paragem.add(chave)
                    modo_paragem = next(iter(modos), "bus" if operador == "Carris Metropolitana" else "all")
                    saida["stops"].append({"name": nome, "x": x, "y": y, "agency": operador,
                        "mode": modo_paragem})
                saida["sources"].append({"name": operador, "url": url, "routes": sum(1 for r in saida["routes"] if r["agency"] == operador)})
                print("GTFS importado:", operador, flush=True)
        except Exception as e:
            aviso = f"{operador}: {e}"
            avisos.append(aviso)
            print("Aviso GTFS:", aviso)
    saida["warnings"] = avisos
    destino = os.path.join(DADOS, "transportes.json")
    try:
        validar_saida(saida)
    except (TypeError, ValueError) as erro:
        if os.path.exists(destino):
            print("Dados GTFS inválidos; a manter a rede anteriormente publicada:", erro)
            with open(destino, encoding="utf-8") as f:
                return json.load(f)
        raise RuntimeError("A validação GTFS impediu a publicação: " + str(erro)) from erro
    if not saida["routes"] or not saida["stops"]:
        if os.path.exists(destino):
            print("Importação sem dados utilizáveis; a manter a rede anteriormente publicada.")
            with open(destino, encoding="utf-8") as f:
                return json.load(f)
        raise RuntimeError(
            "Nenhum feed GTFS produziu simultaneamente percursos e paragens "
            "na área do mapa. Não será criado nem publicado um ficheiro vazio. "
            + " | ".join(avisos)
        )
    tmp = destino + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(saida, f, ensure_ascii=False, separators=(",", ":"))
    os.replace(tmp, destino)
    print("Transportes:", len(saida["routes"]), "troços de linha;", len(saida["stops"]), "paragens/estações.")
    return saida

if __name__ == "__main__":
    importar()
