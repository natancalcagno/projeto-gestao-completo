from src.models.user import db
from datetime import datetime

class Contrato(db.Model):
    __tablename__ = 'contratos'
    
    id = db.Column(db.Integer, primary_key=True)
    numero_contrato = db.Column(db.String(100), unique=True, nullable=False)
    empresa = db.Column(db.String(200), nullable=False)
    data_inicio = db.Column(db.Date, nullable=False)
    data_vencimento = db.Column(db.Date, nullable=False)
    status_contrato = db.Column(db.String(50), nullable=False)  # ativo, vencido, cancelado
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'numero_contrato': self.numero_contrato,
            'empresa': self.empresa,
            'data_inicio': self.data_inicio.isoformat() if self.data_inicio else None,
            'data_vencimento': self.data_vencimento.isoformat() if self.data_vencimento else None,
            'status_contrato': self.status_contrato,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

