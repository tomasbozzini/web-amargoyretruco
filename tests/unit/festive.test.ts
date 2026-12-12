import { describe, expect, it } from 'vitest';
import { argentinaDate, festiveMessage, festiveSeason } from '../../src/lib/festive';

describe('argentinaDate', () => {
  it('usa la hora de Argentina (UTC-3), no la del servidor', () => {
    // 26/12 a las 02:30 UTC = 25/12 a las 23:30 en Argentina.
    expect(argentinaDate(new Date('2026-12-26T02:30:00Z'))).toEqual({ year: 2026, month: 12, day: 25 });
    expect(argentinaDate(new Date('2026-12-26T03:30:00Z'))).toEqual({ year: 2026, month: 12, day: 26 });
  });
});

describe('festiveSeason (automático)', () => {
  it.each([
    ['2026-11-30T15:00:00Z', null],
    ['2026-12-01T15:00:00Z', { season: 'navidad', year: 2027 }],
    ['2026-12-12T15:00:00Z', { season: 'navidad', year: 2027 }],
    // 25/12 a las 23:30 en Argentina: todavía es Navidad.
    ['2026-12-26T02:30:00Z', { season: 'navidad', year: 2027 }],
    // 26/12 a las 00:30 en Argentina: ya es Año Nuevo.
    ['2026-12-26T03:30:00Z', { season: 'anio-nuevo', year: 2027 }],
    ['2026-12-31T23:00:00Z', { season: 'anio-nuevo', year: 2027 }],
    ['2027-01-01T12:00:00Z', { season: 'anio-nuevo', year: 2027 }],
    ['2027-01-06T20:00:00Z', { season: 'anio-nuevo', year: 2027 }],
    ['2027-01-07T12:00:00Z', null],
    ['2027-07-09T12:00:00Z', null],
    // El año siguiente vuelve sola, con el número nuevo.
    ['2027-12-20T12:00:00Z', { season: 'navidad', year: 2028 }],
  ])('%s → %o', (iso, expected) => {
    expect(festiveSeason(new Date(iso))).toEqual(expected);
  });
});

describe('festiveSeason (forzado)', () => {
  it("'off' no muestra nada, ni en Navidad", () => {
    expect(festiveSeason(new Date('2026-12-20T12:00:00Z'), 'off')).toBeNull();
  });

  it('se puede forzar una temporada fuera de fecha (para probar)', () => {
    expect(festiveSeason(new Date('2026-08-10T12:00:00Z'), 'navidad')).toEqual({ season: 'navidad', year: 2026 });
    expect(festiveSeason(new Date('2026-12-10T12:00:00Z'), 'anio-nuevo')).toEqual({ season: 'anio-nuevo', year: 2027 });
  });
});

describe('festiveMessage', () => {
  it('Navidad invita a regalar yerba', () => {
    expect(festiveMessage({ season: 'navidad', year: 2027 })).toEqual({
      lead: '🎄',
      text: '¡Felices fiestas! Regalá yerba esta Navidad',
      tail: '🎁',
    });
  });

  it('Año Nuevo saluda con el año que empieza', () => {
    expect(festiveMessage({ season: 'anio-nuevo', year: 2027 }).text).toBe('¡Feliz 2027! Arrancá el año con mate');
  });
});
