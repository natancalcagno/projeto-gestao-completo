import os
import sys
import secrets
import json
import logging
from dotenv import load_dotenv
# DON'T CHANGE THIS !!!
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from flask import Flask, send_from_directory, jsonify
from flask_cors import CORS
from flask_swagger_ui import get_swaggerui_blueprint
from src.models.user import db
from src.routes.user import user_bp
from src.routes.auth import auth_bp
from src.routes.contrato import contrato_bp
from src.routes.nota import nota_bp

# Carregar variáveis de ambiente
load_dotenv()

app = Flask(__name__, static_folder=os.path.join(os.path.dirname(__file__), 'static'))
# Configurar CORS para permitir requisições do frontend
CORS(app, resources={r"/api/*": {"origins": ["http://localhost:5173", "http://127.0.0.1:5173"], "supports_credentials": True}})

# Usar variável de ambiente para a chave secreta ou gerar uma aleatória
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY') or secrets.token_hex(32)
app.config['SESSION_COOKIE_SAMESITE'] = 'Lax'
app.config['SESSION_COOKIE_HTTPONLY'] = True
app.config['SESSION_COOKIE_SECURE'] = os.environ.get('FLASK_ENV') == 'production'

# Configurar Swagger UI
SWAGGER_URL = '/api/docs'
API_URL = '/api/swagger.json'
swagger_blueprint = get_swaggerui_blueprint(
    SWAGGER_URL,
    API_URL,
    config={
        'app_name': "API de Gestão de Contratos"
    }
)

# Registrar blueprints
app.register_blueprint(swagger_blueprint, url_prefix=SWAGGER_URL)
app.register_blueprint(auth_bp, url_prefix='/api/auth')
app.register_blueprint(user_bp, url_prefix='/api')
app.register_blueprint(contrato_bp, url_prefix='/api')
app.register_blueprint(nota_bp, url_prefix='/api')

# Endpoint para a especificação Swagger
@app.route('/api/swagger.json')
def swagger_spec():
    swagger_path = os.path.join(os.path.dirname(__file__), 'swagger.json')
    with open(swagger_path, 'r') as f:
        return jsonify(json.load(f))

# Configurar banco de dados
app.config['SQLALCHEMY_DATABASE_URI'] = f"sqlite:///{os.path.join(os.path.dirname(__file__), 'database', 'app.db')}"
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db.init_app(app)

# Importar modelos para criar tabelas
from src.models.contrato import Contrato
from src.models.nota import Nota

with app.app_context():
    db.create_all()
    
    # Criar usuário admin padrão se não existir
    from src.models.user import User
    import uuid
    
    admin = User.query.filter_by(tipo_usuario='admin').first()
    if not admin:
        # Gerar credenciais mais seguras
        admin_username = os.environ.get('ADMIN_USERNAME') or f"admin_{uuid.uuid4().hex[:8]}"
        admin_password = os.environ.get('ADMIN_PASSWORD') or secrets.token_urlsafe(12)
        
        admin = User(
            nome='Administrador',
            email=os.environ.get('ADMIN_EMAIL') or 'admin@sistema.com',
            usuario=admin_username,
            tipo_usuario='admin'
        )
        admin.set_password(admin_password)
        db.session.add(admin)
        db.session.commit()
        
        # Exibir credenciais apenas na primeira execução
        print('='*50)
        print('CREDENCIAIS DE ADMINISTRADOR GERADAS:')
        print(f'Usuário: {admin_username}')
        print(f'Senha: {admin_password}')
        print('IMPORTANTE: Guarde estas informações em um local seguro!')
        print('='*50)

@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve(path):
    static_folder_path = app.static_folder
    if static_folder_path is None:
            return "Static folder not configured", 404

    if path != "" and os.path.exists(os.path.join(static_folder_path, path)):
        return send_from_directory(static_folder_path, path)
    else:
        index_path = os.path.join(static_folder_path, 'index.html')
        if os.path.exists(index_path):
            return send_from_directory(static_folder_path, 'index.html')
        else:
            return "index.html not found", 404


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)

