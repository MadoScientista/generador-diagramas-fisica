import { Outlet } from 'react-router-dom';
import { NavBar } from './NavBar.tsx';
import { Footer } from './Footer.tsx';

export function PageLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <NavBar />
      <main className="flex-1">
        <div className="mx-auto w-full max-w-[1300px] px-4 sm:px-8">
          <Outlet />
        </div>
      </main>
      <Footer />
    </div>
  );
}
