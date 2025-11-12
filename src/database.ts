// Tipos para o sistema
export type UserType = 'usuario' | 'entregador';

export interface User {
  id: string;
  nome: string;
  email: string;
  senha: string;
  tipo: UserType;
}

export interface Item {
  id: string;
  nome: string;
  descricao: string;
  preco: number;
  imagem?: string;
}

export interface Pedido {
  id: string;
  usuarioId: string;
  usuarioNome: string;
  itens: { itemId: string; quantidade: number; nome: string; preco: number }[];
  total: number;
  status: 'pendente' | 'aceito' | 'em_entrega' | 'entregue';
  entregadorId?: string;
  entregadorNome?: string;
  dataCriacao: string;
}

// Database em memória
class Database {
  usuarios: User[] = [];
  itens: Item[] = [
    {
      id: '1',
      nome: 'Pizza Margherita',
      descricao: 'Pizza clássica com molho de tomate, mussarela e manjericão',
      preco: 35.90,
    },
    {
      id: '2',
      nome: 'Hambúrguer Artesanal',
      descricao: 'Hambúrguer com carne artesanal, queijo, alface e tomate',
      preco: 28.50,
    },
    {
      id: '3',
      nome: 'Sushi Combo',
      descricao: 'Combo com 20 peças de sushi variado',
      preco: 65.00,
    },
    {
      id: '4',
      nome: 'Açaí com Granola',
      descricao: 'Açaí cremoso com granola, banana e mel',
      preco: 18.90,
    },
    {
      id: '5',
      nome: 'Pastel de Carne',
      descricao: 'Pastel frito recheado com carne moída temperada',
      preco: 8.50,
    },
    {
      id: '6',
      nome: 'Coca-Cola 2L',
      descricao: 'Refrigerante Coca-Cola gelado 2 litros',
      preco: 12.00,
    },
    {
      id: '7',
      nome: 'Salada Caesar',
      descricao: 'Salada com alface, croutons, parmesão e molho caesar',
      preco: 22.90,
    },
    {
      id: '8',
      nome: 'Frango Grelhado',
      descricao: 'Peito de frango grelhado com arroz e batata frita',
      preco: 32.00,
    },
    {
      id: '9',
      nome: 'Brownie com Sorvete',
      descricao: 'Brownie quente com sorvete de creme',
      preco: 16.90,
    },
    {
      id: '10',
      nome: 'Água Mineral 500ml',
      descricao: 'Água mineral natural 500ml',
      preco: 3.50,
    },
  ];
  pedidos: Pedido[] = [];

  // Métodos para usuários
  criarUsuario(nome: string, email: string, senha: string, tipo: UserType): User {
    const novoUsuario: User = {
      id: Date.now().toString(),
      nome,
      email,
      senha,
      tipo,
    };
    this.usuarios.push(novoUsuario);
    return novoUsuario;
  }

  buscarUsuarioPorEmail(email: string): User | undefined {
    return this.usuarios.find((u) => u.email === email);
  }

  buscarUsuarioPorId(id: string): User | undefined {
    return this.usuarios.find((u) => u.id === id);
  }

  fazerLogin(email: string, senha: string): User | null {
    const usuario = this.buscarUsuarioPorEmail(email);
    if (usuario && usuario.senha === senha) {
      return usuario;
    }
    return null;
  }

  // Métodos para itens
  obterItens(): Item[] {
    return this.itens;
  }

  obterItemPorId(id: string): Item | undefined {
    return this.itens.find((item) => item.id === id);
  }

  // Métodos para pedidos
  criarPedido(
    usuarioId: string,
    usuarioNome: string,
    itens: { itemId: string; quantidade: number }[]
  ): Pedido {
    const itensCompletos = itens.map((item) => {
      const itemCompleto = this.obterItemPorId(item.itemId);
      if (!itemCompleto) {
        throw new Error(`Item ${item.itemId} não encontrado`);
      }
      return {
        itemId: item.itemId,
        quantidade: item.quantidade,
        nome: itemCompleto.nome,
        preco: itemCompleto.preco,
      };
    });

    const total = itensCompletos.reduce(
      (acc, item) => acc + item.preco * item.quantidade,
      0
    );

    const novoPedido: Pedido = {
      id: Date.now().toString(),
      usuarioId,
      usuarioNome,
      itens: itensCompletos,
      total,
      status: 'pendente',
      dataCriacao: new Date().toISOString(),
    };

    this.pedidos.push(novoPedido);
    return novoPedido;
  }

  obterPedidosPendentes(): Pedido[] {
    return this.pedidos.filter((p) => p.status === 'pendente');
  }

  obterPedidosPorEntregador(entregadorId: string): Pedido[] {
    return this.pedidos.filter((p) => p.entregadorId === entregadorId);
  }

  obterPedidosPorUsuario(usuarioId: string): Pedido[] {
    return this.pedidos.filter((p) => p.usuarioId === usuarioId);
  }

  aceitarPedido(pedidoId: string, entregadorId: string, entregadorNome: string): boolean {
    const pedido = this.pedidos.find((p) => p.id === pedidoId);
    if (pedido && pedido.status === 'pendente') {
      pedido.status = 'aceito';
      pedido.entregadorId = entregadorId;
      pedido.entregadorNome = entregadorNome;
      return true;
    }
    return false;
  }
}

// Instância única do database
export const database = new Database();

