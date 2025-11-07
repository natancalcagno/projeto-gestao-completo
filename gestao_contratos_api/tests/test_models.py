import unittest
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from src.models.user import User
from src.models.contrato import Contrato
from src.models.nota import Nota
from datetime import date

class TestModels(unittest.TestCase):
    
    def test_user_password(self):
        """Testa a funcionalidade de hash de senha do usuário"""
        user = User(nome="Test User", email="test@example.com", usuario="testuser", tipo_usuario="admin")
        user.set_password("password123")
        
        self.assertTrue(user.check_password("password123"))
        self.assertFalse(user.check_password("wrongpassword"))
    
    def test_contrato_to_dict(self):
        """Testa a conversão de um contrato para dicionário"""
        contrato = Contrato(
            numero_contrato="123/2023",
            empresa="Empresa Teste",
            data_inicio=date(2023, 1, 1),
            data_vencimento=date(2023, 12, 31),
            status="ativo"
        )
        
        contrato_dict = contrato.to_dict()
        
        self.assertEqual(contrato_dict["numero_contrato"], "123/2023")
        self.assertEqual(contrato_dict["empresa"], "Empresa Teste")
        self.assertEqual(contrato_dict["status"], "ativo")
    
    def test_nota_to_dict(self):
        """Testa a conversão de uma nota fiscal para dicionário"""
        nota = Nota(
            data_entrada=date(2023, 5, 15),
            empenho="EMP-2023-001",
            empresa="Fornecedor Teste",
            setor="Compras",
            numero_nota="NF-12345",
            data_nota=date(2023, 5, 10),
            valor=1500.50,
            observacao="Teste de nota fiscal"
        )
        
        nota_dict = nota.to_dict()
        
        self.assertEqual(nota_dict["empenho"], "EMP-2023-001")
        self.assertEqual(nota_dict["empresa"], "Fornecedor Teste")
        self.assertEqual(nota_dict["valor"], 1500.50)

if __name__ == '__main__':
    unittest.main()