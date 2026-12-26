"""Testes offline para validação do importador GTFS de Lisboa."""
import datetime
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


class TestHorarios(unittest.TestCase):
    def test_partidas_pela_primeira_paragem(self):
        passagens = [
            {"trip_id": "a", "stop_sequence": "2", "departure_time": "09:05:00"},
            {"trip_id": "a", "stop_sequence": "1", "departure_time": "08:55:00"},
            {"trip_id": "b", "stop_sequence": "1", "departure_time": "25:10:00"},
        ]
        horas = transportes.partidas_por_hora(passagens, {"a": "r", "b": "r"})["r"]
        self.assertEqual((horas[8], horas[9], horas[1]), (1, 0, 1))

    def test_calendario_so_por_datas(self):
        excecoes = [{"date": "20261226", "service_id": "s", "exception_type": "1"}]
        self.assertEqual(transportes.servicos_ativos([], excecoes, datetime.date(2026, 12, 26)), {"s"})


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
