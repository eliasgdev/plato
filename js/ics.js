// Genera un calendario .ics con las comidas como eventos diarios con alarma.
import { aHora } from './calculos.js';

const dosDigitos = n => String(n).padStart(2, '0');

export function crearIcs(comidas, desde = new Date()) {
  const fecha = `${desde.getFullYear()}${dosDigitos(desde.getMonth() + 1)}${dosDigitos(desde.getDate())}`;
  const sello = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const eventos = comidas.map(c => {
    const [h, m] = aHora(c.min).split(':');
    return [
      'BEGIN:VEVENT',
      `UID:plato-${c.id}-${fecha}@plato`,
      `DTSTAMP:${sello}`,
      `DTSTART:${fecha}T${h}${m}00`,
      'DURATION:PT20M',
      'RRULE:FREQ=DAILY',
      `SUMMARY:${c.nombre} (~${c.kcal} kcal)`,
      'DESCRIPTION:Abre Plato para ver qué pedir.',
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:Hora de ${c.nombre.toLowerCase()}`,
      'TRIGGER:-PT10M',
      'END:VALARM',
      'END:VEVENT',
    ].join('\r\n');
  });
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Plato//ES', 'CALSCALE:GREGORIAN', ...eventos, 'END:VCALENDAR'].join('\r\n') + '\r\n';
}
