import { NavLink, Outlet } from 'react-router-dom';
import './css/tabs-layout.css';

const tabLinks = [
  { to: '/home', label: 'Inicio', shortLabel: 'Inicio' },
  { to: '/search', label: 'Buscar', shortLabel: 'Buscar' },
  { to: '/collection', label: 'Colecao', shortLabel: 'Colecao' },
  { to: '/profile', label: 'Perfil', shortLabel: 'Perfil' },
];

function TabIcon({ label }: { label: string }) {
  switch (label) {
    case 'Inicio':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z" />
        </svg>
      );
    case 'Buscar':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="6.5" />
          <path d="M16.2 16.2 21 21" />
        </svg>
      );
    case 'Colecao':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M7 4.5h10A1.5 1.5 0 0 1 18.5 6v14l-6.5-3-6.5 3V6A1.5 1.5 0 0 1 7 4.5z" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="8" r="3.5" />
          <path d="M5 20a7 7 0 0 1 14 0" />
        </svg>
      );
  }
}

export default function TabsLayout() {
  return (
    <div className="tabs-layout">
      <aside className="tabs-layout__sidebar">
        <NavLink className="tabs-layout__brand" to="/home" aria-label="Ir para inicio">
          <div className="tabs-layout__logo">L</div>
          <span className="tabs-layout__brand-text">Ledgr</span>
        </NavLink>

        <nav className="tabs-layout__nav" aria-label="Navegacao principal">
          {tabLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `tabs-layout__nav-link${isActive ? ' tabs-layout__nav-link--active' : ''}`
              }
            >
              <span className="tabs-layout__nav-icon">
                <TabIcon label={item.label} />
              </span>
              <span className="tabs-layout__nav-label">{item.shortLabel}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="tabs-layout__content">
        <Outlet />
      </main>
    </div>
  );
}
