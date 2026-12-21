import { NavLink } from 'react-router-dom';

const NAV_LINK =
  'flex items-center rounded-full px-3.5 py-1.5 text-sm font-medium text-sky-100 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/80';
const NAV_LINK_ACTIVE = 'bg-white/15 text-white ring-1 ring-inset ring-white/15';

interface NavItemProps {
  to: string;
  label: string;
  end?: boolean;
}

function NavItem({ to, label, end }: NavItemProps) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) => `${NAV_LINK} ${isActive ? NAV_LINK_ACTIVE : ''}`}
    >
      {({ isActive }) => (
        <span
          onClick={(e) => {
            if (isActive) e.preventDefault();
          }}
        >
          {label}
        </span>
      )}
    </NavLink>
  );
}

export function NavBar() {
  return (
    <nav className="sticky top-0 z-50 border-b border-sky-800 bg-sky-700 shadow-sm">
      <div className="mx-auto flex w-full max-w-[1300px] flex-wrap items-center gap-x-6 gap-y-2 px-4 py-2 sm:px-8 md:min-h-16 md:flex-nowrap md:py-0">
        <NavLink
          to="/"
          end
          aria-label="Inicio — Diagramas de Física"
          className="flex shrink-0 items-center rounded-lg text-sky-50 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/80"
        >
          <span className="whitespace-nowrap text-base font-semibold leading-none tracking-tight">
            Diagramas de <span className="text-sky-200">Física</span>
          </span>
        </NavLink>
        <div className="flex w-full flex-wrap items-center justify-center gap-1 md:ml-auto md:w-auto md:justify-start">
          <NavItem to="/" label="Inicio" end />
          <NavItem to="/generador/mruv" label="MRUV" />
          <NavItem to="/generador/fuerza" label="Fuerza" />
          <NavItem to="/generador/plano-cartesiano" label="Plano Cartesiano" />
        </div>
      </div>
    </nav>
  );
}
