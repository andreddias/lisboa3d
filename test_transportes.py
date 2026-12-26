"""Testes offline para validação do importador GTFS de Lisboa."""
import unittest
import io
import zipfile

import transportes


class TestModoGTFS(unittest.TestCase):
    def test_tipos_standard(self):
        self.assertEqual(transportes.modo_gtfs("0"), "tram")
        self.assertEqual(transportes.modo_gtfs("1"), "metro")
        self.assertEqual(transportes.modo_gtfs("2"), "train")
        self.assertEqual(transportes.modo_gtfs("3"), "bus")

    def test_tipos_alargados(self):
        self.assertEqual(transportes.modo_gtfs("900"), "tram")
        self.assertEqual(transportes.modo_gtfs("400"), "metro")
        self.assertEqual(transportes.modo_gtfs("100"), "train")
        self.assertEqual(transportes.modo_gtfs("700"), "bus")

    def test_tipo_desconhecido(self):
        self.assertIsNone(transportes.modo_gtfs("9999"))
        self.assertIsNone(transportes.modo_gtfs("invalido"))


class TestLeituraStreaming(unittest.TestCase):
    def test_leitura_csv_em_streaming(self):
        memoria = io.BytesIO()
        with zipfile.ZipFile(memoria, "w") as arquivo:
            arquivo.writestr("tiny.txt", "stop_id,stop_name" + chr(10) + "1,Teste" + chr(10))
        memoria.seek(0)
        with zipfile.ZipFile(memoria) as arquivo:
            self.assertEqual(
                list(transportes.linhas(arquivo, "tiny.txt")),
                [{"stop_id": "1", "stop_name": "Teste"}],
            )


    def test_formas_relevantes_ignora_shapes_nao_referenciadas(self):
        memoria = io.BytesIO()
        with zipfile.ZipFile(memoria, "w") as arquivo:
            arquivo.writestr(
                "shapes.txt",
                "shape_id,shape_pt_lat,shape_pt_lon,shape_pt_sequence" + chr(10)
                + "usada,38.7,-9.1,2" + chr(10)
                + "ignorada,38.8,-9.2,1" + chr(10)
                + "usada,38.6,-9.0,1" + chr(10),
            )
        memoria.seek(0)
        with zipfile.ZipFile(memoria) as arquivo:
            formas = transportes.formas_relevantes(arquivo, {"usada"})
        self.assertEqual(formas, {"usada": [(2, 38.7, -9.1), (1, 38.6, -9.0)]})


class TestValidacaoGTFS(unittest.TestCase):
    def setUp(self):
        self.dados = {
            "routes": [{"mode": "bus", "shape": [[0, 0], [100, 100]]}],
            "stops": [{"x": 20, "y": 30, "name": "Paragem de teste"}],
        }

    def test_rede_valida(self):
        self.assertTrue(transportes.validar_saida(self.dados))

    def test_rejeita_rede_sem_percursos_ou_paragens(self):
        for chave in ("routes", "stops"):
            dados = dict(self.dados)
            dados[chave] = []
            with self.subTest(chave=chave), self.assertRaises(ValueError):
                transportes.validar_saida(dados)

    def test_rejeita_percurso_malformado(self):
        dados = dict(self.dados)
        dados["routes"] = [{"mode": "bus", "shape": [[0, 0]]}]
        with self.assertRaises(ValueError):
            transportes.validar_saida(dados)

    def test_rejeita_coordenadas_fora_da_area(self):
        dados = dict(self.dados)
        dados["routes"] = [{"mode": "bus", "shape": [[0, 0], [50000, 0]]}]
        with self.assertRaises(ValueError):
            transportes.validar_saida(dados)

    def test_rejeita_paragem_sem_coordenadas(self):
        dados = dict(self.dados)
        dados["stops"] = [{"name": "Sem posição"}]
        with self.assertRaises(ValueError):
            transportes.validar_saida(dados)


if __name__ == "__main__":
    unittest.main()
