import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { database } from '../database';
import type { Item, Pedido, User } from '../database';
import { authService } from '../utils/auth';
import './UsuarioDashboard.css';

interface UsuarioDashboardProps {
  usuario: User;
  onLogout: () => void;
}

export default function UsuarioDashboard({ usuario, onLogout }: UsuarioDashboardProps) {
  const navigate = useNavigate();
  const [itens, setItens] = useState<Item[]>([]);
  const [carrinho, setCarrinho] = useState<{ itemId: string; quantidade: number }[]>([]);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);

  useEffect(() => {
    // Verificar autenticação
    const currentUser = authService.getCurrentUser();
    if (!currentUser || currentUser.tipo !== 'usuario') {
      navigate('/login');
      return;
    }

    setItens(database.obterItens());
    setPedidos(database.obterPedidosPorUsuario(currentUser.id));
  }, [navigate]);

  const atualizarPedidos = () => {
    const currentUser = authService.getCurrentUser();
    if (currentUser) {
      setPedidos(database.obterPedidosPorUsuario(currentUser.id));
    }
  };

  const adicionarAoCarrinho = (itemId: string) => {
    const itemExistente = carrinho.find((c) => c.itemId === itemId);
    if (itemExistente) {
      setCarrinho(
        carrinho.map((c) =>
          c.itemId === itemId ? { ...c, quantidade: c.quantidade + 1 } : c
        )
      );
    } else {
      setCarrinho([...carrinho, { itemId, quantidade: 1 }]);
    }
  };

  const removerDoCarrinho = (itemId: string) => {
    setCarrinho(carrinho.filter((c) => c.itemId !== itemId));
  };

  const atualizarQuantidade = (itemId: string, quantidade: number) => {
    if (quantidade <= 0) {
      removerDoCarrinho(itemId);
    } else {
      setCarrinho(
        carrinho.map((c) =>
          c.itemId === itemId ? { ...c, quantidade } : c
        )
      );
    }
  };

  const criarPedido = () => {
    if (carrinho.length === 0) {
      alert('Adicione itens ao carrinho antes de fazer um pedido!');
      return;
    }

    const currentUser = authService.getCurrentUser();
    if (!currentUser || currentUser.tipo !== 'usuario') {
      navigate('/login');
      return;
    }

    try {
      database.criarPedido(currentUser.id, currentUser.nome, carrinho);
      setCarrinho([]);
      atualizarPedidos();
      alert('Pedido criado com sucesso! Aguarde um entregador aceitar.');
    } catch (error) {
      alert('Erro ao criar pedido: ' + (error as Error).message);
    }
  };

  const getItemNoCarrinho = (itemId: string) => {
    return carrinho.find((c) => c.itemId === itemId);
  };

  const calcularTotalCarrinho = () => {
    return carrinho.reduce((total, item) => {
      const itemCompleto = itens.find((i) => i.id === item.itemId);
      return total + (itemCompleto?.preco || 0) * item.quantidade;
    }, 0);
  };

  return (
    <div className="usuario-dashboard">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>🍔 Plataforma de Pedidos</h1>
          <div className="header-actions">
            <span>Olá, {usuario.nome}!</span>
            <button onClick={onLogout} className="btn-secondary">
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        <div className="dashboard-grid">
          <div className="itens-section">
            <h2 className="section-title">Cardápio</h2>
            <div className="itens-grid">
              {itens.map((item) => {
                const itemCarrinho = getItemNoCarrinho(item.id);
                return (
                  <div key={item.id} className="item-card">
                    <div className="item-info">
                      <h3>{item.nome}</h3>
                      <p className="item-descricao">{item.descricao}</p>
                      <p className="item-preco">
                        R$ {item.preco.toFixed(2).replace('.', ',')}
                      </p>
                    </div>
                    <div className="item-actions">
                      {itemCarrinho ? (
                        <div className="quantidade-control">
                          <button
                            onClick={() =>
                              atualizarQuantidade(
                                item.id,
                                itemCarrinho.quantidade - 1
                              )
                            }
                            className="btn-quantidade"
                          >
                            -
                          </button>
                          <span>{itemCarrinho.quantidade}</span>
                          <button
                            onClick={() =>
                              atualizarQuantidade(
                                item.id,
                                itemCarrinho.quantidade + 1
                              )
                            }
                            className="btn-quantidade"
                          >
                            +
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => adicionarAoCarrinho(item.id)}
                          className="btn-primary btn-adicionar"
                        >
                          Adicionar
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="carrinho-section">
            <h2 className="section-title">Carrinho</h2>
            {carrinho.length === 0 ? (
              <p className="carrinho-vazio">Seu carrinho está vazio</p>
            ) : (
              <>
                <div className="carrinho-itens">
                  {carrinho.map((item) => {
                    const itemCompleto = itens.find((i) => i.id === item.itemId);
                    if (!itemCompleto) return null;
                    return (
                      <div key={item.itemId} className="carrinho-item">
                        <div className="carrinho-item-info">
                          <span className="carrinho-item-nome">
                            {itemCompleto.nome}
                          </span>
                          <span className="carrinho-item-preco">
                            R$ {(itemCompleto.preco * item.quantidade).toFixed(2).replace('.', ',')}
                          </span>
                        </div>
                        <div className="carrinho-item-actions">
                          <div className="quantidade-control">
                            <button
                              onClick={() =>
                                atualizarQuantidade(item.itemId, item.quantidade - 1)
                              }
                              className="btn-quantidade"
                            >
                              -
                            </button>
                            <span>{item.quantidade}</span>
                            <button
                              onClick={() =>
                                atualizarQuantidade(item.itemId, item.quantidade + 1)
                              }
                              className="btn-quantidade"
                            >
                              +
                            </button>
                          </div>
                          <button
                            onClick={() => removerDoCarrinho(item.itemId)}
                            className="btn-remover"
                          >
                            Remover
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="carrinho-total">
                  <strong>Total: R$ {calcularTotalCarrinho().toFixed(2).replace('.', ',')}</strong>
                </div>
                <button onClick={criarPedido} className="btn-primary btn-finalizar">
                  Finalizar Pedido
                </button>
              </>
            )}
          </div>
        </div>

        <div className="pedidos-section">
          <h2 className="section-title">Meus Pedidos</h2>
          {pedidos.length === 0 ? (
            <p className="sem-pedidos">Você ainda não fez nenhum pedido</p>
          ) : (
            <div className="pedidos-grid">
              {pedidos.map((pedido) => (
                <div key={pedido.id} className="pedido-card">
                  <div className="pedido-header">
                    <span className="pedido-id">Pedido #{pedido.id.slice(-6)}</span>
                    <span className={`pedido-status status-${pedido.status}`}>
                      {pedido.status === 'pendente' && '⏳ Pendente'}
                      {pedido.status === 'aceito' && '✅ Aceito'}
                      {pedido.status === 'em_entrega' && '🚴 Em Entrega'}
                      {pedido.status === 'entregue' && '🎉 Entregue'}
                    </span>
                  </div>
                  <div className="pedido-itens">
                    {pedido.itens.map((item, idx) => (
                      <div key={idx} className="pedido-item">
                        <span>{item.nome} x{item.quantidade}</span>
                        <span>R$ {(item.preco * item.quantidade).toFixed(2).replace('.', ',')}</span>
                      </div>
                    ))}
                  </div>
                  <div className="pedido-footer">
                    <strong>Total: R$ {pedido.total.toFixed(2).replace('.', ',')}</strong>
                    {pedido.entregadorNome && (
                      <span className="entregador-info">
                        Entregador: {pedido.entregadorNome}
                      </span>
                    )}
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

