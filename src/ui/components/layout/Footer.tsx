export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
      <div className="mx-auto w-full max-w-[1300px] px-4 sm:px-8">
        <p>Generador de Diagramas de Física &copy; {new Date().getFullYear()}</p>
      </div>
    </footer>
  );
}
