/**
 * Clases utilitarias compartidas.
 * Paleta: sky para acciones/énfasis, slate para superficies y texto.
 */

/** Tarjeta base: superficie blanca con borde y sombra suave. */
export const CARD = 'rounded-xl border border-slate-200 bg-white shadow-sm';

/** Etiqueta de campo de formulario. */
export const FIELD_LABEL = 'text-sm font-medium text-slate-700';

/** Input de texto. */
export const TEXT_INPUT =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 transition-colors placeholder:text-slate-400 hover:border-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20';

/** Botón secundario (exportar). */
export const EXPORT_BUTTON =
  'cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-white disabled:text-slate-300';

/** Botón de reinicio (borrar datos). */
export const CLEAR_BUTTON =
  'mt-2 cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-600 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500';

/** Texto de ayuda bajo un campo. */
export const FIELD_HINT = 'text-xs font-normal text-slate-500';

/** Select nativo estilizado. */
export const SELECT_INPUT =
  'cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 transition-colors hover:border-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20';
