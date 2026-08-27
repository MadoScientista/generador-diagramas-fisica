import { Routes, Route } from 'react-router-dom';
import { PageLayout } from './ui/components/layout/PageLayout.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { MRUVGeneratorPage } from './pages/MRUVGeneratorPage.tsx';
import { PlanoCartesianoGeneratorPage } from './pages/PlanoCartesianoGeneratorPage.tsx';
import { FuerzaGeneratorPage } from './pages/FuerzaGeneratorPage.tsx';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<PageLayout />}>
        <Route index element={<HomePage />} />
        <Route path="generador/mruv" element={<MRUVGeneratorPage />} />
        <Route path="generador/plano-cartesiano" element={<PlanoCartesianoGeneratorPage />} />
        <Route path="generador/fuerza" element={<FuerzaGeneratorPage />} />
      </Route>
    </Routes>
  );
}
