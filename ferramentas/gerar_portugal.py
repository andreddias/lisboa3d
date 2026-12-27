"""Gera dados/portugal.json (costa/fronteira e rios de Portugal continental).

Preparação (uma vez, numa pasta à parte):
  npm pack @cartography/pt@0.0.6 && tar xzf cartography-pt-0.0.6.tgz
  descarregar ne_10m_rivers_lake_centerlines.geojson e ne_10m_rivers_europe.geojson
  do repositório nvkelso/natural-earth-vector (pasta geojson), como rios.geojson e rios_eu.geojson
  pip install shapely
Depois, nessa pasta:  python3 caminho/para/ferramentas/gerar_portugal.py
"""
import json, os
from shapely.geometry import shape, Polygon, MultiPolygon, LineString, box
from shapely.ops import unary_union, transform
repo=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..")
src=open(repo+"/transportes.py",encoding="utf-8").read()
ini=src.index("def mundo(");fim=src.index("def dentro(")
ns={};exec(src[ini:fim],ns);mundo=ns["mundo"]
def proj(g): return transform(lambda x,y,z=None: tuple(zip(*[mundo(la,lo) for lo,la in zip(x,y)])), g)
d=json.load(open("package/dist/municipalities.json"))
partes=[]
for f in d["features"]:
    g=shape(f["geometry"])
    c=g.representative_point()
    if c.x<-10 or c.y<36.8: continue  # só continente
    partes.append(proj(g).buffer(0))
u=unary_union(partes).buffer(60).buffer(-60)
pols=list(u.geoms) if hasattr(u,"geoms") else [u]
aneis=[]
for p in sorted(pols,key=lambda p:-p.area):
    if p.area<2e6 or p.bounds[0]<-200000: continue
    s=p.simplify(120)
    aneis.append([[round(x),round(y)] for x,y in s.exterior.coords][:-1])
    for h in s.interiors:
        if Polygon(h).area>5e5: aneis.append([[round(x),round(y)] for x,y in h.coords][:-1])
r=json.load(open("rios.geojson"));r["features"]+=json.load(open("rios_eu.geojson"))["features"]
area=box(-9.7,36.9,-6.1,42.2)
rios=[]
for f in r["features"]:
    if not f["geometry"]: continue
    g=shape(f["geometry"])
    if not g.intersects(area): continue
    g=proj(g.intersection(area)).intersection(u)
    if g.is_empty: continue
    for l in (g.geoms if hasattr(g,"geoms") else [g]):
        if l.geom_type!="LineString": continue
        l=l.simplify(80)
        rios.append({"nome":f["properties"].get("name") or "","linha":[[round(x),round(y)] for x,y in l.coords]})
out={"fonte":"Limites: CAOP (pacote @cartography/pt 0.0.6). Rios: Natural Earth 1:10m (domínio público). Coordenadas do mapa em metros.","aneis":aneis,"rios":rios}
json.dump(out,open(repo+"/dados/portugal.json","w"),ensure_ascii=False,separators=(",",":"))
xs=[x for a in aneis for x,y in a];ys=[y for a in aneis for x,y in a]
print(len(partes),len(aneis),sum(map(len,aneis)),len(rios),min(xs),max(xs),min(ys),max(ys),sorted({x["nome"] for x in rios}))
print(u.area/1e6, mundo(38.7223,-9.1393), mundo(41.1496,-8.6109))
