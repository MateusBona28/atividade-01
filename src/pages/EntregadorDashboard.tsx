import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { database } from '../database';
import type { Pedido, User } from '../database';
import { authService } from '../utils/auth';
import './EntregadorDashboard.css';

interface EntregadorDashboardProps {
  entregador: User;
  onLogout: () => void;
}

export default function EntregadorDashboard({
  entregador,
  onLogout,
}: EntregadorDashboardProps) {
  const navigate = useNavigate();
  const [pedidosPendentes, setPedidosPendentes] = useState<Pedido[]>([]);
  const [meusPedidos, setMeusPedidos] = useState<Pedido[]>([]);

  useEffect(() => {
    // Verificar autenticação
    const currentUser = authService.getCurrentUser();
    if (!currentUser || currentUser.tipo !== 'entregador') {
      navigate('/login');
      return;
    }

    atualizarPedidos();
    // Atualizar a cada 3 segundos para ver novos pedidos
    const interval = setInterval(atualizarPedidos, 3000);
    return () => clearInterval(interval);
  }, [navigate]);

  const atualizarPedidos = () => {
    setPedidosPendentes(database.obterPedidosPendentes());
    setMeusPedidos(database.obterPedidosPorEntregador(entregador.id));
  };

  const aceitarPedido = (pedidoId: string) => {
    const sucesso = database.aceitarPedido(
      pedidoId,
      entregador.id,
      entregador.nome
    );
    if (sucesso) {
      atualizarPedidos();
      alert('Pedido aceito com sucesso!');
    } else {
      alert('Erro ao aceitar pedido. Ele pode já ter sido aceito por outro entregador.');
    }
  };

  return (
    <div className="entregador-dashboard">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>🚴 Dashboard do Entregador</h1>
          <div className="header-actions">
            <span>Olá, {entregador.nome}!</span>
            <button onClick={onLogout} className="btn-secondary">
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        <div className="pedidos-pendentes-section">
          <h2 className="section-title">Pedidos Disponíveis</h2>
          {pedidosPendentes.length === 0 ? (
            <p className="sem-pedidos">
              Não há pedidos pendentes no momento. Aguarde novos pedidos!
            </p>
          ) : (
            <div className="pedidos-grid">
              {pedidosPendentes.map((pedido) => (
                <div key={pedido.id} className="pedido-card pedido-pendente">
                  <div className="pedido-header">
                    <span className="pedido-id">Pedido #{pedido.id.slice(-6)}</span>
                    <span className="pedido-status status-pendente">
                      ⏳ Pendente
                    </span>
                  </div>
                  <div className="pedido-cliente">
                    <strong>Cliente:</strong> {pedido.usuarioNome}
                  </div>
                  <div className="pedido-itens">
                    <strong>Itens:</strong>
                    {pedido.itens.map((item, idx) => (
                      <div key={idx} className="pedido-item">
                        <span>
                          {item.nome} x{item.quantidade}
                        </span>
                        <span>
                          R$ {(item.preco * item.quantidade).toFixed(2).replace('.', ',')}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="pedido-footer">
                    <strong className="pedido-total">
                      Total: R$ {pedido.total.toFixed(2).replace('.', ',')}
                    </strong>
                    <button
                      onClick={() => aceitarPedido(pedido.id)}
                      className="btn-primary btn-aceitar"
                    >
                      Aceitar Pedido
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="meus-pedidos-section">
          <h2 className="section-title">Meus Pedidos</h2>
          {meusPedidos.length === 0 ? (
            <p className="sem-pedidos">
              Você ainda não aceitou nenhum pedido
            </p>
          ) : (
            <div className="pedidos-grid">
              {meusPedidos.map((pedido) => (
                <div key={pedido.id} className="pedido-card">
                  <div className="pedido-header">
                    <span className="pedido-id">Pedido #{pedido.id.slice(-6)}</span>
                    <span className={`pedido-status status-${pedido.status}`}>
                      {pedido.status === 'aceito' && '✅ Aceito'}
                      {pedido.status === 'em_entrega' && '🚴 Em Entrega'}
                      {pedido.status === 'entregue' && '🎉 Entregue'}
                    </span>
                  </div>
                  <div className="pedido-cliente">
                    <strong>Cliente:</strong> {pedido.usuarioNome}
                  </div>
                  <div className="pedido-itens">
                    <strong>Itens:</strong>
                    {pedido.itens.map((item, idx) => (
                      <div key={idx} className="pedido-item">
                        <span>
                          {item.nome} x{item.quantidade}
                        </span>
                        <span>
                          R$ {(item.preco * item.quantidade).toFixed(2).replace('.', ',')}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="pedido-footer">
                    <strong className="pedido-total">
                      Total: R$ {pedido.total.toFixed(2).replace('.', ',')}
                    </strong>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

