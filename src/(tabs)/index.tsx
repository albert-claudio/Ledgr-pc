import { type RefObject, useRef } from 'react';
import { Link } from 'react-router-dom';
import { profileSummary, tabGames } from './mock-data';
import './css/index.css';

const popularGames = [tabGames[0], tabGames[1], tabGames[2], tabGames[3]];
const friendGames = [tabGames[1], tabGames[3], tabGames[4], tabGames[5]];

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" />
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

  const amount = Math.max(track.clientWidth * 0.72, 260);
  track.scrollBy({
    left: direction === 'left' ? -amount : amount,
    behavior: 'smooth',
  });
}

export default function HomeTab() {
  const popularRef = useRef<HTMLDivElement>(null);
  const friendsRef = useRef<HTMLDivElement>(null);

  return (
    <section className="home-tab">
      <header className="home-tab__topbar">
        <div className="home-tab__heading">
          <div className="home-tab__logo">L</div>
          <h1>Inicio</h1>
        </div>

        <button className="home-tab__menu" type="button" aria-label="Abrir menu">
          <MenuIcon />
        </button>
      </header>

      <div className="home-tab__desktop-grid">
        <div className="home-tab__main">
          <section className="home-tab__section">
            <div className="home-tab__section-head">
              <h2 className="home-tab__section-title">Populares</h2>
              <div className="home-tab__carousel-controls">
                <button
                  className="home-tab__carousel-button"
                  type="button"
                  aria-label="Voltar populares"
                  onClick={() => scrollCarousel(popularRef, 'left')}
                >
                  <ChevronIcon direction="left" />
                </button>
                <button
                  className="home-tab__carousel-button"
                  type="button"
                  aria-label="Avancar populares"
                  onClick={() => scrollCarousel(popularRef, 'right')}
                >
                  <ChevronIcon direction="right" />
                </button>
              </div>
            </div>

            <div ref={popularRef} className="home-tab__carousel-track">
              {popularGames.map((game, index) => (
                <article
                  key={game.id}
                  className={`home-tab__poster-card${index > 1 ? ' home-tab__poster-card--thin' : ''}`}
                >
                  <img src={game.coverUrl} alt={game.title} loading="lazy" />
                </article>
              ))}
            </div>
          </section>

          <section className="home-tab__section">
            <div className="home-tab__section-head">
              <h2 className="home-tab__section-title">Popular With Friends</h2>
              <div className="home-tab__carousel-controls">
                <button
                  className="home-tab__carousel-button"
                  type="button"
                  aria-label="Voltar populares com amigos"
                  onClick={() => scrollCarousel(friendsRef, 'left')}
                >
                  <ChevronIcon direction="left" />
                </button>
                <button
                  className="home-tab__carousel-button"
                  type="button"
                  aria-label="Avancar populares com amigos"
                  onClick={() => scrollCarousel(friendsRef, 'right')}
                >
                  <ChevronIcon direction="right" />
                </button>
              </div>
            </div>

            <div ref={friendsRef} className="home-tab__carousel-track">
              {friendGames.map((game, index) => (
                <article
                  key={game.id}
                  className={`home-tab__poster-card${index > 1 ? ' home-tab__poster-card--thin' : ''}`}
                >
                  <img src={game.coverUrl} alt={game.title} loading="lazy" />
                </article>
              ))}
            </div>
          </section>
        </div>

        <aside className="home-tab__sidebar">
          <section className="home-tab__profile-card">
            <span className="home-tab__eyebrow">Conta</span>
            <strong>{profileSummary.displayName}</strong>
            <p>{profileSummary.steamStatus}</p>
          </section>

          <Link className="home-tab__catalog-card" to="/catalog">
            <div>
              <span className="home-tab__catalog-label">Descubra o catalogo</span>
            </div>
            <span className="home-tab__catalog-arrow" aria-hidden="true">
              ›
            </span>
          </Link>
        </aside>
      </div>
    </section>
  );
}
