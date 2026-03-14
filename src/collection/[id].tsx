import type { CSSProperties } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getCollectionById } from './mock-data';
import './css/detail.css';

function coverStyle(accent: string) {
  return { '--accent': accent } as CSSProperties;
}

export default function CollectionDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const collection = getCollectionById(id);

  return (
    <section className="collection-detail">
      <header className="collection-detail__hero">
        <button className="collection-detail__back" type="button" onClick={() => navigate(-1)}>
          Voltar
        </button>

        <div className="collection-detail__hero-copy">
          <p className="collection-detail__eyebrow">Colecao personalizada</p>
          <h2 className="collection-detail__title">
            {collection ? collection.title : 'Colecao nao encontrada'}
          </h2>
          <p className="collection-detail__text">
            {collection
              ? collection.description
              : 'O identificador informado nao corresponde a nenhuma colecao mock da versao web.'}
          </p>
        </div>

        <aside className="collection-detail__meta-card">
          <span>{collection?.subtitle || 'Sem dados'}</span>
          <strong>{collection ? `${collection.games.length} jogos` : '0 jogos'}</strong>
          <small>Rota dinamica convertida de React Native para React web.</small>
        </aside>
      </header>

      {collection ? (
        <>
          <div className="collection-detail__toolbar">
            <Link className="collection-detail__action collection-detail__action--ghost" to="/collection">
              Voltar para colecao
            </Link>
            <Link className="collection-detail__action collection-detail__action--primary" to="/collection/status/playing">
              Ver jogos em andamento
            </Link>
          </div>

          <div className="collection-detail__grid">
            {collection.games.map((game) => (
              <article key={game.id} className="collection-detail__card">
                <div className="collection-detail__cover" style={coverStyle(game.accent)}>
                  <span>{game.title.slice(0, 2).toUpperCase()}</span>
                </div>

                <div className="collection-detail__card-copy">
                  <div className="collection-detail__card-head">
                    <strong>{game.title}</strong>
                    <span className={`collection-detail__badge collection-detail__badge--${game.status}`}>
                      {game.status}
                    </span>
                  </div>

                  <p>{game.description}</p>

                  <dl className="collection-detail__meta">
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

                  <div className="collection-detail__actions">
                    <Link className="collection-detail__action collection-detail__action--ghost" to={`/games/${game.id}`}>
                      Abrir jogo
                    </Link>
                    <Link
                      className="collection-detail__action collection-detail__action--ghost"
                      to={`/collection/status/${game.status}`}
                    >
                      Ver status
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      ) : (
        <div className="collection-detail__empty">
          <strong>Colecao nao encontrada.</strong>
          <p>Use uma rota valida como `/collection/1`, `/collection/2` ou `/collection/3`.</p>
          <Link className="collection-detail__action collection-detail__action--primary" to="/collection">
            Ir para colecao
          </Link>
        </div>
      )}
    </section>
  );
}
