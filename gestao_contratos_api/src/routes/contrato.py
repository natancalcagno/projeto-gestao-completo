from flask import Blueprint, request, jsonify
from src.models.user import db
from src.models.contrato import Contrato
from src.routes.auth import login_required
from datetime import datetime, date, timedelta

contrato_bp = Blueprint('contrato', __name__)

@contrato_bp.route('/contratos', methods=['GET'])
@login_required
def get_contratos():
    # Parâmetros de paginação
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    
    # Limitar o número máximo de itens por página para evitar sobrecarga
    if per_page > 50:
        per_page = 50
    
    # Consulta paginada
    pagination = Contrato.query.paginate(page=page, per_page=per_page, error_out=False)
    contratos = pagination.items
    
    # Calcular alertas de vencimento
    hoje = date.today()
    limite_alerta = hoje + timedelta(days=30)
    
    result = []
    for contrato in contratos:
        contrato_dict = contrato.to_dict()
        
        # Verificar se está próximo do vencimento
        if contrato.data_vencimento:
            if hoje <= contrato.data_vencimento <= limite_alerta:
                dias_restantes = (contrato.data_vencimento - hoje).days
                contrato_dict['alerta_vencimento'] = True
                contrato_dict['dias_restantes'] = dias_restantes
            else:
                contrato_dict['alerta_vencimento'] = False
                contrato_dict['dias_restantes'] = None
        
        result.append(contrato_dict)
    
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
        'items': result,
        'pagination': pagination_info
    }), 200

@contrato_bp.route('/contratos/<int:id>', methods=['GET'])
@login_required
def get_contrato(id):
    contrato = Contrato.query.get(id)
    if not contrato:
        return jsonify({'error': 'Contrato não encontrado'}), 404
    return jsonify(contrato.to_dict()), 200

@contrato_bp.route('/contratos', methods=['POST'])
@login_required
def create_contrato():
    data = request.get_json()
    
    numero_contrato = data.get('numero_contrato')
    empresa = data.get('empresa')
    data_inicio = data.get('data_inicio')
    data_vencimento = data.get('data_vencimento')
    status_contrato = data.get('status_contrato', 'ativo')
    
    if not all([numero_contrato, empresa, data_inicio, data_vencimento]):
        return jsonify({'error': 'Todos os campos obrigatórios devem ser preenchidos'}), 400
    
    # Verificar se o número do contrato já existe
    if Contrato.query.filter_by(numero_contrato=numero_contrato).first():
        return jsonify({'error': 'Número de contrato já existe'}), 400
    
    # Converter strings de data para objetos date
    try:
        data_inicio_obj = datetime.strptime(data_inicio, '%Y-%m-%d').date()
        data_vencimento_obj = datetime.strptime(data_vencimento, '%Y-%m-%d').date()
    except ValueError:
        return jsonify({'error': 'Formato de data inválido. Use YYYY-MM-DD'}), 400
    
    novo_contrato = Contrato(
        numero_contrato=numero_contrato,
        empresa=empresa,
        data_inicio=data_inicio_obj,
        data_vencimento=data_vencimento_obj,
        status_contrato=status_contrato
    )
    
    db.session.add(novo_contrato)
    db.session.commit()
    
    return jsonify({
        'message': 'Contrato criado com sucesso',
        'contrato': novo_contrato.to_dict()
    }), 201

@contrato_bp.route('/contratos/<int:id>', methods=['PUT'])
@login_required
def update_contrato(id):
    contrato = Contrato.query.get(id)
    if not contrato:
        return jsonify({'error': 'Contrato não encontrado'}), 404
    
    data = request.get_json()
    
    if 'numero_contrato' in data:
        # Verificar se o novo número já existe em outro contrato
        existing = Contrato.query.filter_by(numero_contrato=data['numero_contrato']).first()
        if existing and existing.id != id:
            return jsonify({'error': 'Número de contrato já existe'}), 400
        contrato.numero_contrato = data['numero_contrato']
    
    if 'empresa' in data:
        contrato.empresa = data['empresa']
    
    if 'data_inicio' in data:
        try:
            contrato.data_inicio = datetime.strptime(data['data_inicio'], '%Y-%m-%d').date()
        except ValueError:
            return jsonify({'error': 'Formato de data_inicio inválido'}), 400
    
    if 'data_vencimento' in data:
        try:
            contrato.data_vencimento = datetime.strptime(data['data_vencimento'], '%Y-%m-%d').date()
        except ValueError:
            return jsonify({'error': 'Formato de data_vencimento inválido'}), 400
    
    if 'status_contrato' in data:
        contrato.status_contrato = data['status_contrato']
    
    db.session.commit()
    
    return jsonify({
        'message': 'Contrato atualizado com sucesso',
        'contrato': contrato.to_dict()
    }), 200

@contrato_bp.route('/contratos/<int:id>', methods=['DELETE'])
@login_required
def delete_contrato(id):
    contrato = Contrato.query.get(id)
    if not contrato:
        return jsonify({'error': 'Contrato não encontrado'}), 404
    
    db.session.delete(contrato)
    db.session.commit()
    
    return jsonify({'message': 'Contrato excluído com sucesso'}), 200

