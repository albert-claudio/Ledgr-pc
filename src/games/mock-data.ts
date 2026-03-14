import { tabGames } from '../(tabs)/mock-data';

export type GameDetailRecord = {
  id: number;
  title: string;
  studio: string;
  platform: string;
  genre: string;
  rating: number;
  hours: number;
  year: number;
  accent: string;
  description: string;
  summary: string;
  status: string;
  achievements: number;
  completion: string;
  tags: string[];
  screenshots: string[];
  reviews: Array<{
    id: string;
    source: string;
    score: string;
    text: string;
  }>;
};

const studioByTitle: Record<string, string> = {
  'Hollow Knight': 'Team Cherry',
  'Cyberpunk 2077': 'CD Projekt Red',
  Balatro: 'LocalThunk',
  'Persona 3 Reload': 'Atlus',
  'Dave the Diver': 'Mintrocket',
  'Sea of Stars': 'Sabotage Studio',
};

const tagsByStatus: Record<string, string[]> = {
  playing: ['Sessao ativa', 'Prioridade alta', 'Progressao recente'],
  wishlist: ['Proximo da fila', 'Planejado', 'Compra futura'],
  completed: ['Finalizado', 'Historico salvo', 'Review pronta'],
};

export const gameDetails: GameDetailRecord[] = tabGames.map((game) => ({
  id: game.id,
  title: game.title,
  studio: studioByTitle[game.title] || 'Studio independente',
  platform: game.platform,
  genre: game.genre,
  rating: game.rating,
  hours: game.hours,
  year: game.year,
  accent: game.accent,
  description: game.description,
  summary:
    'Versao web da pagina de detalhes com destaque para progresso, resumo editorial e blocos de informacao sem dependencias mobile.',
  status: game.status,
  achievements: 12 + game.id * 7,
  completion: `${Math.min(96, 28 + game.hours)}%`,
  tags: tagsByStatus[game.status],
  screenshots: ['Primeira captura', 'Combate', 'Interface', 'Exploracao'],
  reviews: [
    {
      id: `${game.id}-1`,
      source: 'Editor note',
      score: game.rating.toFixed(1),
      text: `Analise rapida: ${game.description}`,
    },
    {
      id: `${game.id}-2`,
      source: 'Community',
      score: (Math.max(3.8, game.rating - 0.2)).toFixed(1),
      text: 'Feedback consistente sobre loop, acabamento e retorno para novas sessoes.',
    },
  ],
}));

export function getGameDetail(id?: string | null) {
  const parsed = Number(id);
  if (!Number.isFinite(parsed)) return null;
  return gameDetails.find((game) => game.id === parsed) || null;
}
