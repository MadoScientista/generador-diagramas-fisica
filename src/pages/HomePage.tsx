import { Link } from 'react-router-dom';

const CARD =
  'group block rounded-xl border border-slate-200 bg-white p-6 transition duration-200 hover:-translate-y-0.5 hover:border-sky-400 hover:shadow-lg hover:shadow-sky-500/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600';

export function HomePage() {
  return (
    <div className="py-8">
      <h2 className="mb-6 text-xl font-semibold text-slate-900">Generadores Disponibles</h2>
      <div className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(240px,1fr))]">
        <Link to="/generador/mruv" className={CARD}>
          <h3 className="mb-2 text-lg font-semibold text-slate-900 transition-colors group-hover:text-sky-700">
            MRUV
          </h3>
          <p className="text-sm text-slate-500">Movimiento Rectilineo Uniformemente Variado</p>
        </Link>
        <Link to="/generador/plano-cartesiano" className={CARD}>
          <h3 className="mb-2 text-lg font-semibold text-slate-900 transition-colors group-hover:text-sky-700">
            Plano Cartesiano
          </h3>
          <p className="text-sm text-slate-500">Generador de planos cartesianos configurables</p>
        </Link>
        <Link to="/generador/fuerza" className={CARD}>
          <h3 className="mb-2 text-lg font-semibold text-slate-900 transition-colors group-hover:text-sky-700">
            Fuerza
          </h3>
          <p className="text-sm text-slate-500">Diagramas de cuerpo libre (Leyes de Newton)</p>
        </Link>
      </div>
    </div>
  );
}
