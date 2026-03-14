import type { CSSProperties } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getGamesByStatus, statusCopy, type CollectionStatus } from '../mock-data';
import './status.css';

function isStatus(value?: string): value is CollectionStatus {
  return value === 'playing' || value === 'wishlist' || value === 'completed';
}

function coverStyle(accent: string) {
  return { '--accent': accent } as CSSProperties;
}

export default function StatusCollectionPage() {
  const navigate = useNavigate();
  const { status } = useParams<{ status: string }>();
  const normalizedStatus = (status || '').toLowerCase();
  const validStatus = isStatus(normalizedStatus) ? normalizedStatus : null;
  const config = validStatus ? statusCopy[validStatus] : null;
  const games = validStatus ? getGamesByStatus(validStatus) : [];

  return (
    <section className="status-detail">
      <header className="status-detail__hero">
        <button className="status-detail__back" type="button" onClick={() => navigate(-1)}>
          Voltar
        </button>

        <div className="status-detail__hero-copy">
          <p className="status-detail__eyebrow">Status</p>
          <h2 className="status-detail__title">{config?.title || 'Status desconhecido'}</h2>
          <p className="status-detail__text">
            {config
              ? config.description
              : 'Use uma rota valida como /collection/status/playing, /wishlist ou /completed.'}
          </p>
        </div>

        <aside className="status-detail__meta-card">
          <span>Lista dinamica</span>
          <strong>{games.length} jogos</strong>
          <small>Conversao de rota mobile para tela web em TSX.</small>
        </aside>
      </header>

      {config ? (
        <>
          <div className="status-detail__toolbar">
            <Link className="status-detail__chip" to="/collection/status/playing">
              Jogando
            </Link>
            <Link className="status-detail__chip" to="/collection/status/wishlist">
              Wishlist
            </Link>
            <Link className="status-detail__chip" to="/collection/status/completed">
              Concluidos
            </Link>
          </div>

          {games.length === 0 ? (
            <div className="status-detail__empty">
              <strong>{config.empty}</strong>
              <Link className="status-detail__action" to="/collection">
                Voltar para colecao
              </Link>
            </div>
          ) : (
            <div className="status-detail__grid">
              {games.map((game) => (
                <article key={game.id} className="status-detail__card">
                  <div className="status-detail__cover" style={coverStyle(game.accent)}>
                    <span>{game.title.slice(0, 2).toUpperCase()}</span>
                  </div>

                  <div className="status-detail__card-copy">
                    <div className="status-detail__card-head">
                      <strong>{game.title}</strong>
                      <span>{game.rating.toFixed(1)}</span>
                    </div>

                    <p>{game.description}</p>

                    <dl className="status-detail__meta">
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
                        <dt>Ano</dt>
                        <dd>{game.year}</dd>
                      </div>
                    </dl>

                    <div className="status-detail__actions">
                      <Link className="status-detail__chip" to={`/games/${game.id}`}>
                        Abrir jogo
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="status-detail__empty">
          <strong>Status invalido.</strong>
          <Link className="status-detail__action" to="/collection">
            Voltar para colecao
          </Link>
        </div>
      )}
    </section>
  );
}
