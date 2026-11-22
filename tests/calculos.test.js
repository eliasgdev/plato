import { test } from 'node:test';
import assert from 'node:assert/strict';
import { plan, horario, deHora, aHora, aHora12, presupuesto, comidaActual, categoriaImc } from '../js/calculos.js';
import { recomendar, OPCIONES, LUGARES } from '../js/comidas.js';
import { crearIcs } from '../js/ics.js';

const perfil = { sexo: 'm', edad: 20, altura: 175, peso: 105, actividad: 'sedentario' };

test('plan: déficit moderado y piso mínimo', () => {
  const p = plan(perfil);
  assert.equal(p.basal, Math.round(10 * 105 + 6.25 * 175 - 5 * 20 + 5));
  assert.ok(p.meta <= p.gasto - 400 && p.meta >= 1500);
  assert.ok(p.ritmo > 0.3 && p.ritmo < 0.7);
  const pequeña = plan({ sexo: 'f', edad: 50, altura: 150, peso: 50, actividad: 'sedentario' });
  assert.equal(pequeña.meta, 1200);
});

test('plan: proteína sobre peso de referencia, no peso total', () => {
  const p = plan(perfil);
  assert.ok(p.proteina < 105 * 1.6);
  assert.ok(p.proteina >= 120);
});

test('categorías de IMC', () => {
  assert.equal(categoriaImc(22), 'Peso saludable');
  assert.equal(categoriaImc(34.3), 'Obesidad grado I');
});

test('horas', () => {
  assert.equal(deHora('06:30'), 390);
  assert.equal(aHora(390), '06:30');
  assert.equal(aHora(1440 + 30), '00:30');
  assert.equal(aHora12(13 * 60 + 5), '1:05 p. m.');
  assert.equal(aHora12(0), '12:00 a. m.');
});

test('horario de un día normal', () => {
  const h = horario(deHora('06:00'), deHora('23:00'), 2000);
  const ids = h.map(c => c.id);
  assert.deepEqual(ids, ['desayuno', 'mediamanana', 'almuerzo', 'onces', 'cena']);
  assert.equal(aHora(h[0].min), '06:30');
  assert.equal(aHora(h.at(-1).min), '20:00');
  const suma = h.reduce((s, c) => s + c.kcal, 0);
  assert.ok(Math.abs(suma - 2000) <= 30);
});

test('horario cuando se duerme después de medianoche', () => {
  const h = horario(deHora('09:00'), deHora('01:00'), 2000);
  assert.equal(aHora(h.at(-1).min), '22:00');
  assert.ok(h.every((c, i) => i === 0 || c.min > h[i - 1].min));
});

test('horario respeta horas fijas', () => {
  const h = horario(deHora('06:00'), deHora('22:00'), 2000, { almuerzo: deHora('13:00') });
  assert.equal(aHora(h.find(c => c.id === 'almuerzo').min), '13:00');
});

test('presupuesto se achica si te pasaste antes', () => {
  const h = horario(deHora('06:00'), deHora('23:00'), 2000);
  const normal = presupuesto(h, 'almuerzo', {}, 2000);
  const pasado = presupuesto(h, 'almuerzo', { desayuno: 1000 }, 2000);
  assert.equal(normal, h.find(c => c.id === 'almuerzo').kcal);
  assert.ok(pasado < normal);
  assert.ok(presupuesto(h, 'cena', { desayuno: 3000 }, 2000) >= 120);
});

test('comida actual', () => {
  const h = horario(deHora('06:00'), deHora('23:00'), 2000);
  assert.equal(comidaActual(h, deHora('06:00'), new Set()).id, 'desayuno');
  assert.equal(comidaActual(h, deHora('12:10'), new Set(['desayuno'])).id, 'almuerzo');
});

test('recomendaciones: todas del lugar y tipo, ordenadas', () => {
  for (const lugar of Object.keys(LUGARES)) {
    for (const tipo of ['desayuno', 'snack', 'almuerzo', 'cena']) {
      const r = recomendar({ lugar, tipo, presupuesto: 500 });
      assert.ok(r.length > 0, `sin opciones para ${lugar}/${tipo}`);
      assert.ok(r.every(o => o.lugares.includes(lugar) && o.tipos.includes(tipo)));
    }
  }
  const snack = recomendar({ lugar: 'tienda', tipo: 'snack', presupuesto: 160 });
  assert.ok(snack[0].cabe);
});

test('ids de opciones únicos', () => {
  assert.equal(new Set(OPCIONES.map(o => o.id)).size, OPCIONES.length);
});

test('ics', () => {
  const h = horario(deHora('06:00'), deHora('23:00'), 2000);
  const ics = crearIcs(h, new Date(2026, 10, 21));
  assert.match(ics, /DTSTART:20261121T063000/);
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, h.length);
});
