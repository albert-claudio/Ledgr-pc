import { NavLink, Outlet } from 'react-router-dom';
import { utilityLinks } from './root-pages-data';
import './css/root-layout.css';

export default function RootLayout() {
  return (
    <div className="root-layout">
      <div className="root-layout__glow root-layout__glow--left" aria-hidden="true" />
      <div className="root-layout__glow root-layout__glow--right" aria-hidden="true" />

      <header className="root-layout__header">
        <div>
          <p className="root-layout__eyebrow">Utility pages</p>
          <h1 className="root-layout__title">Ferramentas e fluxos auxiliares</h1>
        </div>

        <nav className="root-layout__nav" aria-label="Paginas utilitarias">
          {utilityLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `root-layout__link${isActive ? ' root-layout__link--active' : ''}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="root-layout__content">
        <Outlet />
      </main>
    </div>
  );
}
