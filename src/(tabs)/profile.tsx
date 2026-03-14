import { type RefObject, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { beginSteamAuthFlow } from '../lib/steam-auth';
import { useSupabaseAuth } from '../providers/SupabaseAuthProvider';
import { profileSummary, tabGames } from './mock-data';
import './css/profile.css';

const currentGaming = [tabGames[0], tabGames[1], tabGames[2], tabGames[4]];
const wantToPlay = [tabGames[3], tabGames[5], tabGames[1], tabGames[0]];
const favoriteGame = tabGames[1];
const profileAvatarUrl =
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=900&q=80';

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m4 20 4.2-1 9.1-9.1a2.2 2.2 0 0 0-3.1-3.1L5.1 15.9 4 20Z" />
      <path d="m12.9 8.1 3 3" />
    </svg>
  );
}

function ChevronIcon({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {direction === 'left' ? <path d="m15 5-7 7 7 7" /> : <path d="m9 5 7 7-7 7" />}
    </svg>
  );
}

function scrollCarousel(trackRef: RefObject<HTMLDivElement | null>, direction: 'left' | 'right') {
  const track = trackRef.current;
  if (!track) return;

  const amount = Math.max(track.clientWidth * 0.68, 260);
  track.scrollBy({
    left: direction === 'left' ? -amount : amount,
    behavior: 'smooth',
  });
}

export default function ProfileTab() {
  const { configError } = useSupabaseAuth();
  const [steamBusy, setSteamBusy] = useState(false);
  const [steamError, setSteamError] = useState<string | null>(null);
  const gamingRef = useRef<HTMLDivElement>(null);
  const wishlistRef = useRef<HTMLDivElement>(null);

  async function handleSteamConnect() {
    setSteamError(null);
    setSteamBusy(true);
    try {
      await beginSteamAuthFlow();
    } catch (error) {
      setSteamError(
        error instanceof Error ? error.message : 'Nao foi possivel iniciar a conexao com a Steam.',
      );
      setSteamBusy(false);
    }
  }

  return (
    <section className="profile-tab">
      <header className="profile-tab__topbar">
        <div className="profile-tab__heading">
          <div className="profile-tab__logo">L</div>
          <h1>Profile</h1>
        </div>

        <button className="profile-tab__menu" type="button" aria-label="Abrir menu">
          <MenuIcon />
        </button>
      </header>

      <section className="profile-tab__hero">
        <div className="profile-tab__avatar-shell">
          <img className="profile-tab__avatar" src={profileAvatarUrl} alt={profileSummary.displayName} />
          <button className="profile-tab__edit-button" type="button" aria-label="Editar perfil">
            <EditIcon />
          </button>
        </div>

        <div className="profile-tab__identity">
          <h2>{profileSummary.username}</h2>
          <p>{profileSummary.favoriteGenre} Nerd • Soulslike Lover • Backlog infinito</p>
        </div>

        <div className="profile-tab__stats-row">
          <article className="profile-tab__stat-card">
            <strong>13</strong>
            <span>Jogos zerados</span>
          </article>

          <article className="profile-tab__stat-card">
            <strong>180</strong>
            <span>Trophies</span>
          </article>

          <article className="profile-tab__stat-card profile-tab__stat-card--favorite">
            <img src={favoriteGame.coverUrl} alt={favoriteGame.title} loading="lazy" />
            <div>
              <strong>{favoriteGame.title}</strong>
              <span>Favorite Game</span>
            </div>
          </article>
        </div>

        <div className="profile-tab__actions">
          <button
            className="profile-tab__steam-button"
            type="button"
            onClick={handleSteamConnect}
            disabled={steamBusy}
          >
            {steamBusy ? 'Conectando Steam...' : 'Conectar Steam'}
          </button>
          {steamError ? <small className="profile-tab__feedback profile-tab__feedback--error">{steamError}</small> : null}
          {configError ? <small className="profile-tab__feedback profile-tab__feedback--error">{configError}</small> : null}
          {!steamError && !configError ? (
            <small className="profile-tab__feedback">{profileSummary.steamStatus}</small>
          ) : null}
        </div>
      </section>

      <section className="profile-tab__section">
        <div className="profile-tab__section-head">
          <h3 className="profile-tab__section-title">Currently Gaming</h3>

          <div className="profile-tab__section-actions">
            <Link className="profile-tab__see-all" to="/collection/status/playing">
              See all
            </Link>
            <div className="profile-tab__carousel-controls">
              <button
                className="profile-tab__carousel-button"
                type="button"
                aria-label="Voltar jogando agora"
                onClick={() => scrollCarousel(gamingRef, 'left')}
              >
                <ChevronIcon direction="left" />
              </button>
              <button
                className="profile-tab__carousel-button"
                type="button"
                aria-label="Avancar jogando agora"
                onClick={() => scrollCarousel(gamingRef, 'right')}
              >
                <ChevronIcon direction="right" />
              </button>
            </div>
          </div>
        </div>

        <div ref={gamingRef} className="profile-tab__carousel-track">
          {currentGaming.map((game) => (
            <article key={game.id} className="profile-tab__game-card">
              <img src={game.coverUrl} alt={game.title} loading="lazy" />
            </article>
          ))}
        </div>
      </section>

      <section className="profile-tab__section">
        <div className="profile-tab__section-head">
          <h3 className="profile-tab__section-title">Want To Play</h3>

          <div className="profile-tab__section-actions">
            <Link className="profile-tab__see-all" to="/collection/status/wishlist">
              See all
            </Link>
            <div className="profile-tab__carousel-controls">
              <button
                className="profile-tab__carousel-button"
                type="button"
                aria-label="Voltar wishlist"
                onClick={() => scrollCarousel(wishlistRef, 'left')}
              >
                <ChevronIcon direction="left" />
              </button>
              <button
                className="profile-tab__carousel-button"
                type="button"
                aria-label="Avancar wishlist"
                onClick={() => scrollCarousel(wishlistRef, 'right')}
              >
                <ChevronIcon direction="right" />
              </button>
            </div>
          </div>
        </div>

        <div ref={wishlistRef} className="profile-tab__carousel-track">
          {wantToPlay.map((game) => (
            <article key={game.id} className="profile-tab__game-card">
              <img src={game.coverUrl} alt={game.title} loading="lazy" />
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}
