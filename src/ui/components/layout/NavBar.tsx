import { NavLink } from 'react-router-dom';

export function NavBar() {
  return (
    <nav className="navbar">
      <NavLink to="/" className="navbar-brand" end>
        Generador de{'\n'}diagramas
      </NavLink>
      <div className="navbar-links">
        <NavLink to="/" end>
          {({ isActive }) => (
            <span
              className={isActive ? 'active' : ''}
              onClick={(e) => {
                if (isActive) e.preventDefault();
              }}
            >
              Inicio
            </span>
          )}
        </NavLink>
        <NavLink to="/generador/mruv">
          {({ isActive }) => (
            <span
              className={isActive ? 'active' : ''}
              onClick={(e) => {
                if (isActive) e.preventDefault();
              }}
            >
              MRUV
            </span>
          )}
        </NavLink>
        <NavLink to="/generador/fuerza">
          {({ isActive }) => (
            <span
              className={isActive ? 'active' : ''}
              onClick={(e) => {
                if (isActive) e.preventDefault();
              }}
            >
              Fuerza
            </span>
          )}
        </NavLink>
        <NavLink to="/generador/plano-cartesiano">
          {({ isActive }) => (
            <span
              className={isActive ? 'active' : ''}
              onClick={(e) => {
                if (isActive) e.preventDefault();
              }}
            >
              Plano Cartesiano
            </span>
          )}
        </NavLink>
      </div>
    </nav>
  );
}
