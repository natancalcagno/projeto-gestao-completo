from flask import Blueprint, request, jsonify
from src.models.user import db, User
from src.routes.auth import login_required, admin_required

user_bp = Blueprint('user', __name__)

@user_bp.route('/users', methods=['GET'])
@admin_required
def get_users():
    users = User.query.all()
    return jsonify([user.to_dict() for user in users]), 200

@user_bp.route('/users/<int:id>', methods=['GET'])
@admin_required
def get_user(id):
    user = User.query.get(id)
    if not user:
        return jsonify({'error': 'Usuário não encontrado'}), 404
    return jsonify(user.to_dict()), 200

@user_bp.route('/users/<int:id>', methods=['PUT'])
@admin_required
def update_user(id):
    user = User.query.get(id)
    if not user:
        return jsonify({'error': 'Usuário não encontrado'}), 404
    
    data = request.get_json()
    
    if 'nome' in data:
        user.nome = data['nome']
    
    if 'email' in data:
        # Verificar se o email já existe em outro usuário
        existing = User.query.filter_by(email=data['email']).first()
        if existing and existing.id != id:
            return jsonify({'error': 'Email já cadastrado'}), 400
        user.email = data['email']
    
    if 'usuario' in data:
        # Verificar se o usuário já existe
        existing = User.query.filter_by(usuario=data['usuario']).first()
        if existing and existing.id != id:
            return jsonify({'error': 'Usuário já existe'}), 400
        user.usuario = data['usuario']
    
    if 'senha' in data and data['senha']:
        user.set_password(data['senha'])
    
    if 'tipo_usuario' in data:
        user.tipo_usuario = data['tipo_usuario']
    
    db.session.commit()
    
    return jsonify({
        'message': 'Usuário atualizado com sucesso',
        'user': user.to_dict()
    }), 200

@user_bp.route('/users/<int:id>', methods=['DELETE'])
@admin_required
def delete_user(id):
    user = User.query.get(id)
    if not user:
        return jsonify({'error': 'Usuário não encontrado'}), 404
    
    db.session.delete(user)
    db.session.commit()
    
    return jsonify({'message': 'Usuário excluído com sucesso'}), 200

