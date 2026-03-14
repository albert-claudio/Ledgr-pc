import type { CSSProperties } from 'react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { shelfSummaries, tabGames, type TabGame } from './mock-data';
import './css/collection.css';

type CollectionFilter = 'all' | TabGame['status'];

const filters: Array<{ value: CollectionFilter; label: string }> = [
  { value: 'all', label: 'Tudo' },
  { value: 'playing', label: 'Jogando' },
  { value: 'wishlist', label: 'Wishlist' },
  { value: 'completed', label: 'Concluidos' },
];

export default function CollectionTab() {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<CollectionFilter>('all');

  const filteredGames = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return tabGames.filter((game) => {
      const matchesFilter = filter === 'all' ? true : game.status === filter;
      const matchesQuery = normalizedQuery
        ? `${game.title} ${game.genre} ${game.platform}`.toLowerCase().includes(normalizedQuery)
        : true;

      return matchesFilter && matchesQuery;
    });
  }, [filter, query]);

  return (
    <section className="collection-tab">
      <header className="collection-tab__header">
        <div>
          <p className="collection-tab__eyebrow">Colecao</p>
          <h2 className="collection-tab__title">Shelves convertidas para interface web</h2>
        </div>
        <p className="collection-tab__text">
          A antiga tela mobile foi reescrita com cards HTML, filtros e busca local.
        </p>
      </header>

      <div className="collection-tab__summary-grid">
        {shelfSummaries.map((shelf) => (
          <article key={shelf.id} className="collection-tab__summary-card">
            <span className="collection-tab__summary-count">{shelf.count}</span>
            <strong>{shelf.title}</strong>
            <p>{shelf.note}</p>
            <Link className="collection-tab__summary-link" to={`/collection/status/${shelf.id}`}>
              Abrir lista
            </Link>
          </article>
        ))}
      </div>

      <section className="collection-tab__toolbar">
        <div className="collection-tab__search">
          <label htmlFor="collection-search">Buscar na colecao</label>
          <input
            id="collection-search"
            type="search"
            placeholder="Filtrar por titulo ou plataforma"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>

        <div className="collection-tab__filters" role="tablist" aria-label="Filtros da colecao">
          {filters.map((item) => (
            <button
              key={item.value}
              className={`collection-tab__filter${filter === item.value ? ' collection-tab__filter--active' : ''}`}
              type="button"
              onClick={() => setFilter(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      <section className="collection-tab__results">
        <div className="collection-tab__section-head">
          <div>
            <p className="collection-tab__section-eyebrow">Backlog</p>
            <h3 className="collection-tab__section-title">{filteredGames.length} jogos visiveis</h3>
          </div>
        </div>

        {filteredGames.length === 0 ? (
          <div className="collection-tab__empty">
            <strong>Nenhum jogo encontrado.</strong>
            <p>Ajuste a busca ou troque o filtro selecionado.</p>
          </div>
        ) : (
          <div className="collection-tab__grid">
            {filteredGames.map((game) => (
              <article key={game.id} className="collection-tab__card">
                <div
                  className="collection-tab__cover"
                  style={{ '--accent': game.accent } as CSSProperties}
                >
                  <span>{game.title.slice(0, 2).toUpperCase()}</span>
                </div>
                <div className="collection-tab__card-copy">
                  <div className="collection-tab__card-head">
                    <strong>{game.title}</strong>
                    <span className={`collection-tab__badge collection-tab__badge--${game.status}`}>
                      {game.status}
                    </span>
                  </div>
                  <p>{game.description}</p>
                  <dl className="collection-tab__meta">
                    <div>
                      <dt>Genero</dt>
                      <dd>{game.genre}</dd>
                    </div>
                    <div>
                      <dt>Plataforma</dt>
                      <dd>{game.platform}</dd>
                    </div>
                    <div>
                      <dt>Horas</dt>
                      <dd>{game.hours}h</dd>
                    </div>
                    <div>
                      <dt>Nota</dt>
                      <dd>{game.rating.toFixed(1)}</dd>
                    </div>
                  </dl>
                  <div className="collection-tab__card-actions">
                    <Link className="collection-tab__card-link" to={`/collection/status/${game.status}`}>
                      Ver status
                    </Link>
                    <Link className="collection-tab__card-link" to={`/collection/${(game.id % 3) + 1}`}>
                      Ver colecao
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}
