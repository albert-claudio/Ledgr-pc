import type { CSSProperties } from 'react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { tabGames } from './(tabs)/mock-data';
import { catalogGenres, catalogPlatforms } from './root-pages-data';
import './css/catalog.css';

type DateFilter = 'all' | 'recent' | 'classic';

export default function CatalogPage() {
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');
  const [genreFilter, setGenreFilter] = useState('all');
  const [platformFilter, setPlatformFilter] = useState('all');

  const filteredGames = useMemo(() => {
    return tabGames.filter((game) => {
      const matchesDate =
        dateFilter === 'all'
          ? true
          : dateFilter === 'recent'
            ? game.year >= 2023
            : game.year < 2023;
      const matchesGenre = genreFilter === 'all' ? true : game.genre === genreFilter;
      const matchesPlatform = platformFilter === 'all' ? true : game.platform === platformFilter;

      return matchesDate && matchesGenre && matchesPlatform;
    });
  }, [dateFilter, genreFilter, platformFilter]);

  return (
    <section className="catalog-page">
      <header className="catalog-page__header">
        <div>
          <p className="catalog-page__eyebrow">Catalogo</p>
          <h2 className="catalog-page__title">Descubra jogos em uma interface web</h2>
        </div>
        <p className="catalog-page__text">
          Filtros simples substituindo modais mobile e lista nativa por grid responsivo em CSS.
        </p>
      </header>

      <section className="catalog-page__filters">
        <label>
          Periodo
          <select value={dateFilter} onChange={(event) => setDateFilter(event.target.value as DateFilter)}>
            <option value="all">Todos</option>
            <option value="recent">2023 em diante</option>
            <option value="classic">Antes de 2023</option>
          </select>
        </label>

        <label>
          Genero
          <select value={genreFilter} onChange={(event) => setGenreFilter(event.target.value)}>
            <option value="all">Todos</option>
            {catalogGenres.map((genre) => (
              <option key={genre} value={genre}>
                {genre}
              </option>
            ))}
          </select>
        </label>

        <label>
          Plataforma
          <select value={platformFilter} onChange={(event) => setPlatformFilter(event.target.value)}>
            <option value="all">Todas</option>
            {catalogPlatforms.map((platform) => (
              <option key={platform} value={platform}>
                {platform}
              </option>
            ))}
          </select>
        </label>
      </section>

      <div className="catalog-page__grid">
        {filteredGames.map((game) => (
          <article key={game.id} className="catalog-page__card">
            <div className="catalog-page__cover" style={{ '--accent': game.accent } as CSSProperties}>
              <span>{game.title.slice(0, 2).toUpperCase()}</span>
            </div>
            <div className="catalog-page__card-copy">
              <strong>{game.title}</strong>
              <span>
                {game.genre} / {game.platform} / {game.year}
              </span>
              <p>{game.description}</p>
            </div>
            <div className="catalog-page__card-actions">
              <Link className="catalog-page__link" to={`/games/${game.id}`}>
                Abrir jogo
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
