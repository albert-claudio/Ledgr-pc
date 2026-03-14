export type TabGame = {
  id: number;
  title: string;
  genre: string;
  platform: string;
  rating: number;
  hours: number;
  year: number;
  status: 'playing' | 'wishlist' | 'completed';
  accent: string;
  coverUrl: string;
  description: string;
};

export type TimelineEntry = {
  id: number;
  label: string;
  title: string;
  detail: string;
  when: string;
};

export type ReviewEntry = {
  id: number;
  game: string;
  author: string;
  score: string;
  excerpt: string;
};

export type ShelfSummary = {
  id: string;
  title: string;
  count: number;
  note: string;
};

export const tabGames: TabGame[] = [
  {
    id: 1,
    title: 'Hollow Knight',
    genre: 'Metroidvania',
    platform: 'PC',
    rating: 4.9,
    hours: 32,
    year: 2017,
    status: 'playing',
    accent: '#5ce1e6',
    coverUrl:
      'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/367520/library_600x900_2x.jpg',
    description: 'Exploracao intensa, combate tecnico e progresso constante.',
  },
  {
    id: 2,
    title: 'Cyberpunk 2077',
    genre: 'RPG',
    platform: 'PC',
    rating: 4.7,
    hours: 58,
    year: 2023,
    status: 'completed',
    accent: '#f5d742',
    coverUrl:
      'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1091500/library_600x900_2x.jpg',
    description: 'Campanha grande com foco em narrativa e builds.',
  },
  {
    id: 3,
    title: 'Balatro',
    genre: 'Roguelike',
    platform: 'Switch',
    rating: 4.8,
    hours: 14,
    year: 2024,
    status: 'playing',
    accent: '#ff8e6b',
    coverUrl:
      'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2379780/library_600x900_2x.jpg',
    description: 'Runs curtas, loop forte e alta rejogabilidade.',
  },
  {
    id: 4,
    title: 'Persona 3 Reload',
    genre: 'JRPG',
    platform: 'Xbox',
    rating: 4.6,
    hours: 21,
    year: 2024,
    status: 'wishlist',
    accent: '#88a7ff',
    coverUrl:
      'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2161700/library_600x900_2x.jpg',
    description: 'Ritmo social com dungeon crawler e interface limpa.',
  },
  {
    id: 5,
    title: 'Dave the Diver',
    genre: 'Adventure',
    platform: 'PC',
    rating: 4.5,
    hours: 18,
    year: 2023,
    status: 'completed',
    accent: '#69d2a8',
    coverUrl:
      'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1868140/library_600x900_2x.jpg',
    description: 'Gestao casual com exploracao, missao curta e humor leve.',
  },
  {
    id: 6,
    title: 'Sea of Stars',
    genre: 'Turn-based RPG',
    platform: 'PlayStation',
    rating: 4.4,
    hours: 11,
    year: 2023,
    status: 'wishlist',
    accent: '#8b6cff',
    coverUrl:
      'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1244090/library_600x900_2x.jpg',
    description: 'Arte forte, trilha marcante e combate classico.',
  },
];

export const timelineEntries: TimelineEntry[] = [
  {
    id: 1,
    label: 'Hoje',
    title: 'Sessao registrada em Hollow Knight',
    detail: 'Mais 2h de progresso, mapa do Deepnest atualizado.',
    when: '20:45',
  },
  {
    id: 2,
    label: 'Ontem',
    title: 'Wishlist atualizada',
    detail: 'Persona 3 Reload entrou na fila de proximos jogos.',
    when: '22:10',
  },
  {
    id: 3,
    label: 'Ontem',
    title: 'Review favoritada',
    detail: 'Comentario salvo para revisar build de Cyberpunk 2077.',
    when: '18:30',
  },
  {
    id: 4,
    label: 'Esta semana',
    title: 'Colecao sincronizada',
    detail: '3 jogos marcados como concluidos e 2 movidos para jogando.',
    when: 'Seg',
  },
];

export const reviewEntries: ReviewEntry[] = [
  {
    id: 1,
    game: 'Balatro',
    author: 'Player Archive',
    score: '5.0',
    excerpt: 'Loop excelente, cada run parece curta e altamente recompensadora.',
  },
  {
    id: 2,
    game: 'Sea of Stars',
    author: 'Retro Nights',
    score: '4.5',
    excerpt: 'Visual forte e combate preciso, com ritmo melhor no mid game.',
  },
  {
    id: 3,
    game: 'Cyberpunk 2077',
    author: 'Night Feed',
    score: '4.8',
    excerpt: 'Narrativa consistente e mundo bem mais solido na versao atual.',
  },
];

export const shelfSummaries: ShelfSummary[] = [
  {
    id: 'playing',
    title: 'Jogando agora',
    count: tabGames.filter((game) => game.status === 'playing').length,
    note: 'Foco nas proximas sessoes e progresso recente.',
  },
  {
    id: 'wishlist',
    title: 'Wishlist',
    count: tabGames.filter((game) => game.status === 'wishlist').length,
    note: 'Fila priorizada para proximas compras e downloads.',
  },
  {
    id: 'completed',
    title: 'Concluidos',
    count: tabGames.filter((game) => game.status === 'completed').length,
    note: 'Titulos finalizados com historico de horas e nota.',
  },
];

export const profileSummary = {
  username: '@albert.dev',
  displayName: 'Albert Andrade',
  role: 'PC collector and backlog curator',
  joinedAt: 'Membro desde 2024',
  streak: '12 dias',
  favoriteGenre: 'RPG',
  steamStatus: 'Steam conectada',
  stats: [
    { id: 'games', label: 'Jogos rastreados', value: '148' },
    { id: 'hours', label: 'Horas este mes', value: '64h' },
    { id: 'reviews', label: 'Reviews salvas', value: '19' },
  ],
};
