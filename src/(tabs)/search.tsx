import { type RefObject, useMemo, useRef, useState } from 'react';
import { reviewEntries, tabGames } from './mock-data';
import './css/search.css';

function normalize(text: string) {
  return text.trim().toLowerCase();
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16.2 16.2 21 21" />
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

  const amount = Math.max(track.clientWidth * 0.7, 260);
  track.scrollBy({
    left: direction === 'left' ? -amount : amount,
    behavior: 'smooth',
  });
}

function Rating({ value }: { value: number }) {
  return (
    <div className="search-tab__rating" aria-label={`${value.toFixed(1)} de 5 estrelas`}>
      {Array.from({ length: 5 }, (_, index) => (
        <span key={index} className={index < Math.round(value) ? 'is-active' : ''}>
          {'\u2605'}
        </span>
      ))}
      <small>({value.toFixed(1)})</small>
    </div>
  );
}

const highlightedGames = [tabGames[2], tabGames[3], tabGames[1], tabGames[0]];

export default function SearchTab() {
  const [query, setQuery] = useState('');
  const carouselRef = useRef<HTMLDivElement>(null);
  const normalizedQuery = normalize(query);

  const results = useMemo(() => {
    if (!normalizedQuery) return [];

    return tabGames.filter((game) => {
      const haystack = `${game.title} ${game.genre} ${game.platform} ${game.description}`;
      return normalize(haystack).includes(normalizedQuery);
    });
  }, [normalizedQuery]);

  return (
    <section className="search-tab">
      <header className="search-tab__topbar">
        <div className="search-tab__heading">
          <div className="search-tab__logo">L</div>
          <h1>Buscar</h1>
        </div>

        <button className="search-tab__menu" type="button" aria-label="Abrir menu">
          <MenuIcon />
        </button>
      </header>

      <section className="search-tab__search-shell">
        <label className="search-tab__searchbox" htmlFor="search-games">
          <input
            id="search-games"
            type="search"
            placeholder="Buscar titulo, genero..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <span className="search-tab__search-icon">
            <SearchIcon />
          </span>
        </label>
      </section>

      {normalizedQuery ? (
        <section className="search-tab__results">
          <div className="search-tab__results-head">
            <h2>Resultados</h2>
            <span>{results.length} encontrados</span>
          </div>

          {results.length === 0 ? (
            <div className="search-tab__empty">Nenhum jogo encontrado para essa busca.</div>
          ) : (
            <div className="search-tab__results-grid">
              {results.map((game) => (
                <article key={game.id} className="search-tab__result-card">
                  <img src={game.coverUrl} alt={game.title} loading="lazy" />
                  <div className="search-tab__result-copy">
                    <strong>{game.title}</strong>
                    <span>
                      {game.genre} / {game.platform}
                    </span>
                    <p>{game.description}</p>
                    <Rating value={game.rating} />
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
          <section className="search-tab__section">
            <div className="search-tab__section-head">
              <h2 className="search-tab__section-title">Populares da Semana</h2>
              <div className="search-tab__carousel-controls">
                <button
                  className="search-tab__carousel-button"
                  type="button"
                  aria-label="Voltar populares da semana"
                  onClick={() => scrollCarousel(carouselRef, 'left')}
                >
                  <ChevronIcon direction="left" />
                </button>
                <button
                  className="search-tab__carousel-button"
                  type="button"
                  aria-label="Avancar populares da semana"
                  onClick={() => scrollCarousel(carouselRef, 'right')}
                >
                  <ChevronIcon direction="right" />
                </button>
              </div>
            </div>

            <div ref={carouselRef} className="search-tab__carousel-track">
              {highlightedGames.map((game) => (
                <article key={game.id} className="search-tab__poster-card">
                  <img src={game.coverUrl} alt={game.title} loading="lazy" />
                  <div className="search-tab__poster-meta">
                    <Rating value={game.rating} />
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="search-tab__reviews">
            <h2 className="search-tab__section-title">Reviews</h2>

            <div className="search-tab__review-list">
              {reviewEntries.map((review, index) => {
                const game = highlightedGames[index] ?? highlightedGames[0];

                return (
                  <article key={review.id} className="search-tab__review-card">
                    <div className="search-tab__review-head">
                      <div className="search-tab__avatar">{review.author.slice(0, 2).toUpperCase()}</div>
                      <div>
                        <strong>@{review.author.toLowerCase().replace(/[^a-z0-9]+/g, '')}</strong>
                        <span>{review.game}</span>
                      </div>
                    </div>

                    <p>{review.excerpt}</p>

                    <div className="search-tab__review-foot">
                      <Rating value={Number(review.score)} />
                      <img src={game.coverUrl} alt={game.title} loading="lazy" />
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </>
      )}
    </section>
  );
}
