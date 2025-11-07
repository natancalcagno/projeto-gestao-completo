from flask import Blueprint, request, jsonify, session
from src.models.user import db, User
from functools import wraps

auth_bp = Blueprint('auth', __name__)

def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({'error': 'Não autorizado'}), 401
        return f(*args, **kwargs)
    return decorated_function

def admin_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({'error': 'Não autorizado'}), 401
        user = User.query.get(session['user_id'])
        if not user or user.tipo_usuario != 'admin':
            return jsonify({'error': 'Acesso negado. Apenas administradores.'}), 403
        return f(*args, **kwargs)
    return decorated_function

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    usuario = data.get('usuario')
    senha = data.get('senha')
    
    if not usuario or not senha:
        return jsonify({'error': 'Usuário e senha são obrigatórios'}), 400
    
    user = User.query.filter_by(usuario=usuario).first()
    
    if user and user.check_password(senha):
        session['user_id'] = user.id
        session['tipo_usuario'] = user.tipo_usuario
        return jsonify({
            'message': 'Login realizado com sucesso',
            'user': user.to_dict()
        }), 200
    
    return jsonify({'error': 'Usuário ou senha inválidos'}), 401

@auth_bp.route('/logout', methods=['POST'])
def logout():
    session.clear()
    return jsonify({'message': 'Logout realizado com sucesso'}), 200

@auth_bp.route('/me', methods=['GET'])
@login_required
def get_current_user():
    user = User.query.get(session['user_id'])
    if user:
        return jsonify(user.to_dict()), 200
    return jsonify({'error': 'Usuário não encontrado'}), 404

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    
    # Verificar se já existe usuário admin
    admin_exists = User.query.filter_by(tipo_usuario='admin').first()
    
    nome = data.get('nome')
    email = data.get('email')
    usuario = data.get('usuario')
    senha = data.get('senha')
    tipo_usuario = data.get('tipo_usuario', 'usuario')
    
    if not all([nome, email, usuario, senha]):
        return jsonify({'error': 'Todos os campos são obrigatórios'}), 400
    
    # Se já existe admin e não está logado como admin, não pode criar outro admin
    if tipo_usuario == 'admin' and admin_exists:
        if 'user_id' not in session:
            return jsonify({'error': 'Não autorizado'}), 401
        current_user = User.query.get(session['user_id'])
        if not current_user or current_user.tipo_usuario != 'admin':
            return jsonify({'error': 'Apenas administradores podem criar outros administradores'}), 403
    
    # Verificar se usuário ou email já existem
    if User.query.filter_by(usuario=usuario).first():
        return jsonify({'error': 'Usuário já existe'}), 400
    
    if User.query.filter_by(email=email).first():
        return jsonify({'error': 'Email já cadastrado'}), 400
    
    # Criar novo usuário
    new_user = User(
        nome=nome,
        email=email,
        usuario=usuario,
        tipo_usuario=tipo_usuario
    )
    new_user.set_password(senha)
    
    db.session.add(new_user)
    db.session.commit()
    
    return jsonify({
        'message': 'Usuário criado com sucesso',
        'user': new_user.to_dict()
    }), 201

