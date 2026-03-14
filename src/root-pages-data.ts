import { reviewEntries, tabGames, timelineEntries } from './(tabs)/mock-data';

export const catalogGenres = ['RPG', 'Metroidvania', 'Roguelike', 'Adventure', 'Turn-based RPG', 'JRPG'];
export const catalogPlatforms = ['PC', 'Switch', 'PlayStation', 'Xbox'];

export const diaryEntries = timelineEntries.slice(0, 4).map((entry, index) => {
  const game = tabGames[index % tabGames.length];
  return {
    id: entry.id,
    createdAt: entry.label,
    title: game.title,
    igdbId: game.id,
    text: entry.detail,
    coverAccent: game.accent,
    genre: game.genre,
  };
});

export const debugDiagnostics = [
  {
    id: 'steam-account',
    name: 'Steam Account',
    status: 'ok',
    message: 'Conta vinculada e apta para sincronizacao.',
    details: 'Ultima conexao validada com retorno consistente da pagina web.',
  },
  {
    id: 'mappings',
    name: 'IGDB Mappings',
    status: 'warning',
    message: 'Alguns mapeamentos exigem revisao manual.',
    details: 'Jogos novos podem precisar de confirmacao antes de abrir detalhes completos.',
  },
  {
    id: 'sync-jobs',
    name: 'Sync Jobs',
    status: 'ok',
    message: 'Fila de sincronizacao sem travas pendentes.',
    details: 'Nenhum worker em estado de erro na simulacao web.',
  },
  {
    id: 'events',
    name: 'Events Table',
    status: 'ok',
    message: 'Eventos visiveis e timeline pronta para leitura.',
    details: 'Estrutura convertida para cards web e dados locais.',
  },
];

export const steamAuthPhases = [
  'Validando retorno da Steam...',
  'Preparando a conta web...',
  'Sincronizando biblioteca mock...',
  'Finalizando conexao...',
];

export const utilityLinks = [
  { to: '/catalog', label: 'Catalogo' },
  { to: '/diary', label: 'Diario' },
  { to: '/debug-steam', label: 'Debug Steam' },
];

export const editorialReviews = reviewEntries;
