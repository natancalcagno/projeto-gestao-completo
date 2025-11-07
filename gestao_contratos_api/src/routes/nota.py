from flask import Blueprint, request, jsonify
from src.models.user import db
from src.models.nota import Nota
from src.routes.auth import login_required
from datetime import datetime

nota_bp = Blueprint('nota', __name__)

@nota_bp.route('/notas', methods=['GET'])
@login_required
def get_notas():
    # Parâmetros de paginação
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    
    # Limitar o número máximo de itens por página para evitar sobrecarga
    if per_page > 50:
        per_page = 50
    
    # Consulta paginada
    pagination = Nota.query.order_by(Nota.data_entrada.desc()).paginate(
        page=page, per_page=per_page, error_out=False
    )
    
    # Informações de paginação
    pagination_info = {
        'total': pagination.total,
        'pages': pagination.pages,
        'current_page': page,
        'per_page': per_page,
        'has_next': pagination.has_next,
        'has_prev': pagination.has_prev
    }
    
    return jsonify({
        'items': [nota.to_dict() for nota in pagination.items],
        'pagination': pagination_info
    }), 200

@nota_bp.route('/notas/<int:id>', methods=['GET'])
@login_required
def get_nota(id):
    nota = Nota.query.get(id)
    if not nota:
        return jsonify({'error': 'Nota não encontrada'}), 404
    return jsonify(nota.to_dict()), 200

@nota_bp.route('/notas', methods=['POST'])
@login_required
def create_nota():
    data = request.get_json()
    
    data_entrada = data.get('data_entrada')
    empenho = data.get('empenho')
    empresa = data.get('empresa')
    setor = data.get('setor')
    numero_nota = data.get('numero_nota')
    data_nota = data.get('data_nota')
    valor = data.get('valor')
    data_saida = data.get('data_saida')
    observacao = data.get('observacao', '')
    
    if not all([data_entrada, empenho, empresa, setor, numero_nota, data_nota, valor]):
        return jsonify({'error': 'Todos os campos obrigatórios devem ser preenchidos'}), 400
    
    # Converter strings de data para objetos date
    try:
        data_entrada_obj = datetime.strptime(data_entrada, '%Y-%m-%d').date()
        data_nota_obj = datetime.strptime(data_nota, '%Y-%m-%d').date()
        data_saida_obj = datetime.strptime(data_saida, '%Y-%m-%d').date() if data_saida else None
    except ValueError:
        return jsonify({'error': 'Formato de data inválido. Use YYYY-MM-DD'}), 400
    
    # Converter valor para float
    try:
        valor_float = float(valor)
    except ValueError:
        return jsonify({'error': 'Valor inválido'}), 400
    
    nova_nota = Nota(
        data_entrada=data_entrada_obj,
        empenho=empenho,
        empresa=empresa,
        setor=setor,
        numero_nota=numero_nota,
        data_nota=data_nota_obj,
        valor=valor_float,
        data_saida=data_saida_obj,
        observacao=observacao
    )
    
    db.session.add(nova_nota)
    db.session.commit()
    
    return jsonify({
        'message': 'Nota criada com sucesso',
        'nota': nova_nota.to_dict()
    }), 201

@nota_bp.route('/notas/<int:id>', methods=['PUT'])
@login_required
def update_nota(id):
    nota = Nota.query.get(id)
    if not nota:
        return jsonify({'error': 'Nota não encontrada'}), 404
    
    data = request.get_json()
    
    if 'data_entrada' in data:
        try:
            nota.data_entrada = datetime.strptime(data['data_entrada'], '%Y-%m-%d').date()
        except ValueError:
            return jsonify({'error': 'Formato de data_entrada inválido'}), 400
    
    if 'empenho' in data:
        nota.empenho = data['empenho']
    
    if 'empresa' in data:
        nota.empresa = data['empresa']
    
    if 'setor' in data:
        nota.setor = data['setor']
    
    if 'numero_nota' in data:
        nota.numero_nota = data['numero_nota']
    
    if 'data_nota' in data:
        try:
            nota.data_nota = datetime.strptime(data['data_nota'], '%Y-%m-%d').date()
        except ValueError:
            return jsonify({'error': 'Formato de data_nota inválido'}), 400
    
    if 'valor' in data:
        try:
            nota.valor = float(data['valor'])
        except ValueError:
            return jsonify({'error': 'Valor inválido'}), 400
    
    if 'data_saida' in data:
        if data['data_saida']:
            try:
                nota.data_saida = datetime.strptime(data['data_saida'], '%Y-%m-%d').date()
            except ValueError:
                return jsonify({'error': 'Formato de data_saida inválido'}), 400
        else:
            nota.data_saida = None
    
    if 'observacao' in data:
        nota.observacao = data['observacao']
    
    db.session.commit()
    
    return jsonify({
        'message': 'Nota atualizada com sucesso',
        'nota': nota.to_dict()
    }), 200

@nota_bp.route('/notas/<int:id>', methods=['DELETE'])
@login_required
def delete_nota(id):
    nota = Nota.query.get(id)
    if not nota:
        return jsonify({'error': 'Nota não encontrada'}), 404
    
    db.session.delete(nota)
    db.session.commit()
    
    return jsonify({'message': 'Nota excluída com sucesso'}), 200

