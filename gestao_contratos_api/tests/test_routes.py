import unittest
import sys
import os
import json
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from src import main
from src.models.user import db, User

class TestRoutes(unittest.TestCase):
    
    def setUp(self):
        """Configuração para cada teste"""
        main.app.config['TESTING'] = True
        main.app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///:memory:'
        self.app = main.app.test_client()
        
        with main.app.app_context():
            db.create_all()
            
            # Criar usuário de teste
            test_user = User(
                nome="Test Admin",
                email="admin@test.com",
                usuario="testadmin",
                tipo_usuario="admin"
            )
            test_user.set_password("testpassword")
            db.session.add(test_user)
            db.session.commit()
    
    def tearDown(self):
        """Limpeza após cada teste"""
        with main.app.app_context():
            db.session.remove()
            db.drop_all()
    
    def test_login(self):
        """Testa o endpoint de login"""
        response = self.app.post('/api/auth/login', 
            data=json.dumps({
                'usuario': 'testadmin',
                'senha': 'testpassword'
            }),
            content_type='application/json'
        )
        
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertTrue('success' in data)
    
    def test_login_invalid(self):
        """Testa o login com credenciais inválidas"""
        response = self.app.post('/api/auth/login', 
            data=json.dumps({
                'usuario': 'testadmin',
                'senha': 'wrongpassword'
            }),
            content_type='application/json'
        )
        
        self.assertEqual(response.status_code, 401)

if __name__ == '__main__':
    unittest.main()