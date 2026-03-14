import { Link, Outlet } from 'react-router-dom';
import './css/games-layout.css';

export default function GameLayout() {
  return (
    <section className="games-layout">
      <header className="games-layout__header">
        <div>
          <p className="games-layout__eyebrow">Game detail</p>
          <h2 className="games-layout__title">Detalhes do jogo em React web</h2>
        </div>

        <nav className="games-layout__nav" aria-label="Navegacao de jogos">
          <Link className="games-layout__link" to="/home">
            Inicio
          </Link>
          <Link className="games-layout__link" to="/search">
            Buscar
          </Link>
          <Link className="games-layout__link" to="/collection">
            Colecao
          </Link>
        </nav>
      </header>

      <div className="games-layout__content">
        <Outlet />
      </div>
    </section>
  );
}
