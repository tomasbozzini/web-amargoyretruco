/**
 * Detalles de las fiestas en la web (franja, gorritos, fuegos artificiales, guirnalda).
 * Se prenden y apagan solos según la fecha en Argentina:
 *   - Navidad:   del 1 al 25 de diciembre.
 *   - Año Nuevo: del 26 de diciembre al 6 de enero (Reyes).
 *   - El resto del año, nada.
 */

export type FestiveSeason = 'navidad' | 'anio-nuevo';
/** 'auto' = según la fecha; 'off' = nunca; o forzar una de las dos temporadas. */
export type FestiveMode = 'auto' | 'off' | FestiveSeason;

export interface Festive {
  season: FestiveSeason;
  /** El año que empieza (el "2027" de "¡Feliz 2027!"). */
  year: number;
}

export interface FestiveMessage {
  /** Emoji del principio (decorativo). */
  lead: string;
  text: string;
  /** Emoji del final (decorativo). */
  tail: string;
}

const TIME_ZONE = 'America/Argentina/Buenos_Aires';

/** Día, mes y año de `now` en la hora de Argentina (el servidor de Vercel corre en UTC). */
export function argentinaDate(now: Date): { year: number; month: number; day: number } {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(now);
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  return { year: get('year'), month: get('month'), day: get('day') };
}

/** Qué temporada mostrar en esta fecha, o `null` si ninguna. */
export function festiveSeason(now: Date, mode: FestiveMode = 'auto'): Festive | null {
  if (mode === 'off') return null;
  const { year, month, day } = argentinaDate(now);
  // En diciembre se festeja el año que viene; en enero, el que acaba de empezar.
  const newYear = month === 12 ? year + 1 : year;
  if (mode !== 'auto') return { season: mode, year: newYear };
  if (month === 12 && day <= 25) return { season: 'navidad', year: newYear };
  if ((month === 12 && day >= 26) || (month === 1 && day <= 6)) return { season: 'anio-nuevo', year: newYear };
  return null;
}

/** Mensaje de la franja de arriba. */
export function festiveMessage(festive: Festive): FestiveMessage {
  return festive.season === 'navidad'
    ? { lead: '🎄', text: '¡Felices fiestas! Regalá yerba esta Navidad', tail: '🎁' }
    : { lead: '🥂', text: `¡Feliz ${festive.year}! Arrancá el año con mate`, tail: '🧉' };
}
