from src.models.user import db
from datetime import datetime

class Nota(db.Model):
    __tablename__ = 'notas'
    
    id = db.Column(db.Integer, primary_key=True)
    data_entrada = db.Column(db.Date, nullable=False)
    empenho = db.Column(db.String(100), nullable=False)
    empresa = db.Column(db.String(200), nullable=False)
    setor = db.Column(db.String(100), nullable=False)
    numero_nota = db.Column(db.String(100), nullable=False)
    data_nota = db.Column(db.Date, nullable=False)
    valor = db.Column(db.Float, nullable=False)
    data_saida = db.Column(db.Date, nullable=True)
    observacao = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'data_entrada': self.data_entrada.isoformat() if self.data_entrada else None,
            'empenho': self.empenho,
            'empresa': self.empresa,
            'setor': self.setor,
            'numero_nota': self.numero_nota,
            'data_nota': self.data_nota.isoformat() if self.data_nota else None,
            'valor': self.valor,
            'data_saida': self.data_saida.isoformat() if self.data_saida else None,
            'observacao': self.observacao,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

