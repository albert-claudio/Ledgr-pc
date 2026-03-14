import type { CSSProperties } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getGameDetail } from './mock-data';
import './css/game-detail.css';

function coverStyle(accent: string) {
  return { '--accent': accent } as CSSProperties;
}

export default function GameDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const game = getGameDetail(id);

  return (
    <section className="game-detail">
      <header className="game-detail__hero">
        <button className="game-detail__back" type="button" onClick={() => navigate(-1)}>
          Voltar
        </button>

        {game ? (
          <>
            <div className="game-detail__cover" style={coverStyle(game.accent)}>
              <span>{game.title.slice(0, 2).toUpperCase()}</span>
            </div>

            <div className="game-detail__copy">
              <p className="game-detail__eyebrow">{game.genre}</p>
              <h1 className="game-detail__title">{game.title}</h1>
              <p className="game-detail__text">{game.summary}</p>

              <div className="game-detail__actions">
                <Link className="game-detail__action game-detail__action--primary" to="/collection">
                  Adicionar a colecao
                </Link>
                <Link
                  className="game-detail__action game-detail__action--ghost"
                  to={`/collection/status/${game.status}`}
                >
                  Ver status
                </Link>
              </div>
            </div>

            <aside className="game-detail__score-card">
              <span>Nota media</span>
              <strong>{game.rating.toFixed(1)}</strong>
              <small>{game.platform}</small>
            </aside>
          </>
        ) : (
          <div className="game-detail__missing">
            <strong>Jogo nao encontrado.</strong>
            <p>Use uma rota valida como `/games/1` ate `/games/6`.</p>
            <Link className="game-detail__action game-detail__action--primary" to="/search">
              Ir para busca
            </Link>
          </div>
        )}
      </header>

      {game ? (
        <>
          <section className="game-detail__stats">
            <article className="game-detail__stat-card">
              <span>Studio</span>
              <strong>{game.studio}</strong>
            </article>
            <article className="game-detail__stat-card">
              <span>Horas</span>
              <strong>{game.hours}h</strong>
            </article>
            <article className="game-detail__stat-card">
              <span>Achievements</span>
              <strong>{game.achievements}</strong>
            </article>
            <article className="game-detail__stat-card">
              <span>Completion</span>
              <strong>{game.completion}</strong>
            </article>
          </section>

          <div className="game-detail__content-grid">
            <section className="game-detail__panel">
              <div className="game-detail__section-head">
                <div>
                  <p className="game-detail__section-eyebrow">Sobre</p>
                  <h3 className="game-detail__section-title">Resumo do jogo</h3>
                </div>
              </div>
              <p className="game-detail__body-text">{game.description}</p>

              <div className="game-detail__tags">
                {game.tags.map((tag) => (
                  <span key={tag} className="game-detail__tag">
                    {tag}
                  </span>
                ))}
              </div>
            </section>

            <aside className="game-detail__panel">
              <div className="game-detail__section-head">
                <div>
                  <p className="game-detail__section-eyebrow">Ficha</p>
                  <h3 className="game-detail__section-title">Informacoes principais</h3>
                </div>
              </div>

              <dl className="game-detail__meta">
                <div>
                  <dt>Genero</dt>
                  <dd>{game.genre}</dd>
                </div>
                <div>
                  <dt>Plataforma</dt>
                  <dd>{game.platform}</dd>
                </div>
                <div>
                  <dt>Ano</dt>
                  <dd>{game.year}</dd>
                </div>
                <div>
                  <dt>Status</dt>
                  <dd>{game.status}</dd>
                </div>
              </dl>
            </aside>
          </div>

          <div className="game-detail__content-grid">
            <section className="game-detail__panel">
              <div className="game-detail__section-head">
                <div>
                  <p className="game-detail__section-eyebrow">Capturas</p>
                  <h3 className="game-detail__section-title">Galeria simplificada</h3>
                </div>
              </div>

              <div className="game-detail__shots">
                {game.screenshots.map((shot) => (
                  <article key={shot} className="game-detail__shot" style={coverStyle(game.accent)}>
                    <span>{shot}</span>
                  </article>
                ))}
              </div>
            </section>

            <section className="game-detail__panel">
              <div className="game-detail__section-head">
                <div>
                  <p className="game-detail__section-eyebrow">Reviews</p>
                  <h3 className="game-detail__section-title">Blocos editoriais</h3>
                </div>
              </div>

              <div className="game-detail__reviews">
                {game.reviews.map((review) => (
                  <article key={review.id} className="game-detail__review-card">
                    <div className="game-detail__review-head">
                      <strong>{review.source}</strong>
                      <span>{review.score}</span>
                    </div>
                    <p>{review.text}</p>
                  </article>
                ))}
              </div>
            </section>
          </div>
        </>
      ) : null}
    </section>
  );
}
