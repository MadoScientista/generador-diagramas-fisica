import { NavLink } from 'react-router-dom';

export function NavBar() {
  return (
    <nav className="navbar">
      <NavLink to="/" end>Inicio</NavLink>
      <NavLink to="/generador/mruv">MRUV</NavLink>
      <NavLink to="/generador/plano-cartesiano">Plano Cartesiano</NavLink>
      <NavLink to="/generador/fuerza">Fuerza</NavLink>
    </nav>
  );
}
