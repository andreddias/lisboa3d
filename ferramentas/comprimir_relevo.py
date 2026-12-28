"""Gera dados/relevo.bin.gz a partir de dados/heightmap.r16 (cerca de 5 vezes menor).

Guarda a diferença entre alturas vizinhas em cada linha, com os bytes baixos e altos separados, e comprime.
"""
import array, gzip, os, sys

pasta = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dados")
W = 4097
h = array.array("H")
with open(os.path.join(pasta, "heightmap.r16"), "rb") as f:
    h.fromfile(f, W * W)
if sys.byteorder == "big":
    h.byteswap()
for linha in range(W):
    ini = linha * W
    valores = h[ini:ini + W]
    for k in range(1, W):
        h[ini + k] = (valores[k] - valores[k - 1]) & 0xFFFF
if sys.byteorder == "big":
    h.byteswap()
b = h.tobytes()
with open(os.path.join(pasta, "relevo.bin.gz"), "wb") as f:
    f.write(gzip.compress(b[0::2] + b[1::2], 9, mtime=0))
