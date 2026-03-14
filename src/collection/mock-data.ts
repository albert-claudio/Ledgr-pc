import { tabGames, type TabGame } from '../(tabs)/mock-data';

export type CollectionStatus = TabGame['status'];

export type CollectionDetail = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  gameIds: number[];
};

export const statusCopy: Record<
  CollectionStatus,
  { title: string; description: string; empty: string }
> = {
  playing: {
    title: 'Jogando agora',
    description: 'Sessao ativa, progresso recente e jogos com prioridade imediata.',
    empty: 'Nenhum jogo ativo neste momento.',
  },
  wishlist: {
    title: 'Wishlist',
    description: 'Fila de jogos que voce quer iniciar nas proximas semanas.',
    empty: 'Sua wishlist esta vazia.',
  },
  completed: {
    title: 'Concluidos',
    description: 'Historico dos jogos finalizados com horas e nota registradas.',
    empty: 'Nenhum jogo concluido ainda.',
  },
};

export const customCollections: CollectionDetail[] = [
  {
    id: '1',
    title: 'Indies essenciais',
    subtitle: 'Curadoria pessoal',
    description: 'Selecao de jogos menores com loop forte, arte marcante e boa rejogabilidade.',
    gameIds: [1, 3, 5],
  },
  {
    id: '2',
    title: 'RPG em foco',
    subtitle: 'Campanhas longas',
    description: 'Colecao dedicada a progressao longa, narrativa densa e builds variadas.',
    gameIds: [2, 4, 6],
  },
  {
    id: '3',
    title: 'Backlog 2026',
    subtitle: 'Prioridade do semestre',
    description: 'Fila planejada para manter o backlog sob controle e reduzir jogos pendentes.',
    gameIds: [4, 6, 3],
  },
];

export function getGamesByStatus(status: CollectionStatus) {
  return tabGames.filter((game) => game.status === status);
}

export function getCollectionById(id?: string | null) {
  if (!id) return null;
  const collection = customCollections.find((item) => item.id === String(id));
  if (!collection) return null;

  return {
    ...collection,
    games: collection.gameIds
      .map((gameId) => tabGames.find((game) => game.id === gameId))
      .filter(Boolean) as TabGame[],
  };
}
