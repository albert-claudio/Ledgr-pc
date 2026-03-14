import type { CSSProperties } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getPublicProfile } from './mock-data';
import './css/public-profile.css';

function coverStyle(accent: string) {
  return { '--accent': accent } as CSSProperties;
}

export default function PublicProfilePage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const profile = getPublicProfile(id);

  return (
    <section className="public-profile-page">
      <header className="public-profile-page__hero">
        <button className="public-profile-page__back" type="button" onClick={() => navigate(-1)}>
          Voltar
        </button>

        {profile ? (
          <>
            <div className="public-profile-page__avatar" aria-hidden="true">
              {profile.displayName.slice(0, 1).toUpperCase()}
            </div>

            <div className="public-profile-page__copy">
              <p className="public-profile-page__eyebrow">Perfil publico</p>
              <h1 className="public-profile-page__title">{profile.displayName}</h1>
              <span className="public-profile-page__username">@{profile.username}</span>
              <p className="public-profile-page__text">{profile.bio}</p>

              <div className="public-profile-page__actions">
                <button className="public-profile-page__action public-profile-page__action--primary" type="button">
                  Seguir
                </button>
                <Link className="public-profile-page__action public-profile-page__action--ghost" to="/diary">
                  Ver diario
                </Link>
              </div>
            </div>

            <aside className="public-profile-page__meta-card">
              <span>{profile.followers} seguidores</span>
              <strong>{profile.following} seguindo</strong>
              <small>{profile.completedCount} jogos concluidos</small>
            </aside>
          </>
        ) : (
          <div className="public-profile-page__missing">
            <strong>Perfil nao encontrado.</strong>
            <p>Use uma rota valida como `/u/1`, `/u/2` ou `/u/3`.</p>
            <Link className="public-profile-page__action public-profile-page__action--primary" to="/home">
              Ir para inicio
            </Link>
          </div>
        )}
      </header>

      {profile ? (
        <>
          <section className="public-profile-page__stats">
            <article className="public-profile-page__stat-card">
              <span>Trophies</span>
              <strong>{profile.trophies}</strong>
            </article>
            <article className="public-profile-page__stat-card">
              <span>Favorito</span>
              <strong>{profile.favoriteGame?.title || 'Nenhum'}</strong>
            </article>
            <article className="public-profile-page__stat-card">
              <span>Jogando</span>
              <strong>{profile.playingGames.length}</strong>
            </article>
            <article className="public-profile-page__stat-card">
              <span>Wishlist</span>
              <strong>{profile.wishlistGames.length}</strong>
            </article>
          </section>

          <div className="public-profile-page__content-grid">
            <section className="public-profile-page__panel">
              <div className="public-profile-page__section-head">
                <div>
                  <p className="public-profile-page__section-eyebrow">Jogando atualmente</p>
                  <h3 className="public-profile-page__section-title">Sessao ativa</h3>
                </div>
              </div>

              <div className="public-profile-page__list">
                {profile.playingGames.map((game) => (
                  <article key={game.id} className="public-profile-page__game-card">
                    <div className="public-profile-page__cover" style={coverStyle(game.accent)}>
                      <span>{game.title.slice(0, 2).toUpperCase()}</span>
                    </div>
                    <div className="public-profile-page__game-copy">
                      <strong>{game.title}</strong>
                      <span>
                        {game.genre} / {game.platform}
                      </span>
                    </div>
                    <Link className="public-profile-page__game-link" to={`/games/${game.id}`}>
                      Abrir
                    </Link>
                  </article>
                ))}
              </div>
            </section>

            <section className="public-profile-page__panel">
              <div className="public-profile-page__section-head">
                <div>
                  <p className="public-profile-page__section-eyebrow">Desejo jogar</p>
                  <h3 className="public-profile-page__section-title">Wishlist publica</h3>
                </div>
              </div>

              <div className="public-profile-page__list">
                {profile.wishlistGames.map((game) => (
                  <article key={game.id} className="public-profile-page__game-card">
                    <div className="public-profile-page__cover" style={coverStyle(game.accent)}>
                      <span>{game.title.slice(0, 2).toUpperCase()}</span>
                    </div>
                    <div className="public-profile-page__game-copy">
                      <strong>{game.title}</strong>
                      <span>
                        {game.genre} / {game.platform}
                      </span>
                    </div>
                    <Link className="public-profile-page__game-link" to={`/games/${game.id}`}>
                      Abrir
                    </Link>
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
