import { profileSummary, tabGames } from '../(tabs)/mock-data';

export type PublicProfile = {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  followers: number;
  following: number;
  completedCount: number;
  trophies: number;
  favoriteGameId: number;
  playingIds: number[];
  wishlistIds: number[];
};

const publicProfiles: PublicProfile[] = [
  {
    id: '1',
    username: 'albert.dev',
    displayName: profileSummary.displayName,
    bio: 'Colecionador de backlog, foco em RPGs e organizacao de progresso.',
    followers: 184,
    following: 67,
    completedCount: 39,
    trophies: 126,
    favoriteGameId: 2,
    playingIds: [1, 3],
    wishlistIds: [4, 6],
  },
  {
    id: '2',
    username: 'retro.luna',
    displayName: 'Luna Castro',
    bio: 'Curadoria de indies, diarios de sessao e reviews curtas.',
    followers: 241,
    following: 102,
    completedCount: 54,
    trophies: 88,
    favoriteGameId: 1,
    playingIds: [5, 1],
    wishlistIds: [6, 4],
  },
  {
    id: '3',
    username: 'night.run',
    displayName: 'Rafael Moraes',
    bio: 'Explora RPGs grandes e mantem a wishlist sempre priorizada.',
    followers: 96,
    following: 41,
    completedCount: 21,
    trophies: 44,
    favoriteGameId: 6,
    playingIds: [2, 6],
    wishlistIds: [3, 4],
  },
];

export function getPublicProfile(id?: string | null) {
  if (!id) return null;
  const profile = publicProfiles.find((item) => item.id === String(id));
  if (!profile) return null;

  const favoriteGame = tabGames.find((game) => game.id === profile.favoriteGameId) || null;
  const playingGames = profile.playingIds
    .map((gameId) => tabGames.find((game) => game.id === gameId))
    .filter(Boolean);
  const wishlistGames = profile.wishlistIds
    .map((gameId) => tabGames.find((game) => game.id === gameId))
    .filter(Boolean);

  return {
    ...profile,
    favoriteGame,
    playingGames,
    wishlistGames,
  };
}
