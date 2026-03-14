import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { diaryEntries } from './root-pages-data';
import './css/diary.css';

function coverStyle(accent: string) {
  return { '--accent': accent } as CSSProperties;
}

export default function DiaryPage() {
  return (
    <section className="diary-page">
      <header className="diary-page__header">
        <div>
          <p className="diary-page__eyebrow">Diario</p>
          <h2 className="diary-page__title">Registro recente em formato web</h2>
        </div>
        <p className="diary-page__text">
          Lista de anotacoes convertida de `FlatList` para cards HTML responsivos.
        </p>
      </header>

      <div className="diary-page__list">
        {diaryEntries.map((entry) => (
          <article key={entry.id} className="diary-page__card">
            <div className="diary-page__cover" style={coverStyle(entry.coverAccent)}>
              <span>{entry.title.slice(0, 2).toUpperCase()}</span>
            </div>
            <div className="diary-page__card-copy">
              <div className="diary-page__card-head">
                <strong>{entry.title}</strong>
                <span>{entry.createdAt}</span>
              </div>
              <p>{entry.text}</p>
              <small>{entry.genre}</small>
            </div>
            <Link className="diary-page__link" to={`/games/${entry.igdbId}`}>
              Abrir jogo
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
