// Cálculos puros: calorías, proteína y horario de comidas. Sin DOM, para poder probarlos.

export const ACTIVIDAD = {
  sedentario: { factor: 1.2, texto: 'Casi todo el día sentado', detalle: 'Oficina, clases, poco caminar' },
  ligero: { factor: 1.375, texto: 'Me muevo algo', detalle: 'Camino 30 min o más casi todos los días' },
  moderado: { factor: 1.55, texto: 'Entreno', detalle: 'Gimnasio o deporte 3 a 5 veces por semana' },
};

// Mifflin-St Jeor: la fórmula más usada para estimar el gasto en reposo.
export function tasaBasal({ sexo, peso, altura, edad }) {
  const base = 10 * peso + 6.25 * altura - 5 * edad;
  return sexo === 'm' ? base + 5 : base - 161;
}

export function imc(peso, altura) {
  const m = altura / 100;
  return peso / (m * m);
}

export function categoriaImc(valor) {
  if (valor < 18.5) return 'Bajo peso';
  if (valor < 25) return 'Peso saludable';
  if (valor < 30) return 'Sobrepeso';
  if (valor < 35) return 'Obesidad grado I';
  if (valor < 40) return 'Obesidad grado II';
  return 'Obesidad grado III';
}

const redondear = (n, paso) => Math.round(n / paso) * paso;

export function plan(perfil) {
  const basal = tasaBasal(perfil);
  const gasto = basal * (ACTIVIDAD[perfil.actividad]?.factor ?? 1.2);
  // Déficit moderado: 500 kcal o el 25 % del gasto, lo que sea menor, y nunca por debajo de un mínimo seguro.
  const minimo = perfil.sexo === 'm' ? 1500 : 1200;
  const deficit = Math.min(500, gasto * 0.25);
  const meta = Math.max(minimo, redondear(gasto - deficit, 50));
  const m = perfil.altura / 100;
  // Con sobrepeso la proteína se calcula sobre un peso de referencia (IMC 27), no sobre el peso total.
  const pesoReferencia = Math.min(perfil.peso, 27 * m * m);
  const proteina = redondear(pesoReferencia * 1.6, 5);
  const ritmo = ((gasto - meta) * 7) / 7700; // kg por semana (7700 kcal ≈ 1 kg de grasa)
  return {
    basal: Math.round(basal),
    gasto: Math.round(gasto),
    meta,
    proteina,
    imc: imc(perfil.peso, perfil.altura),
    ritmo,
  };
}

// ---- Horas: se manejan como minutos desde la medianoche ----

export function deHora(texto) {
  const [h, m] = String(texto).split(':').map(Number);
  return h * 60 + (m || 0);
}

export function aHora(minutos) {
  const t = ((Math.round(minutos) % 1440) + 1440) % 1440;
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
}

export function aHora12(minutos) {
  const t = ((Math.round(minutos) % 1440) + 1440) % 1440;
  const h = Math.floor(t / 60);
  const m = String(t % 60).padStart(2, '0');
  const sufijo = h < 12 ? 'a. m.' : 'p. m.';
  return `${h % 12 === 0 ? 12 : h % 12}:${m} ${sufijo}`;
}

const cuarto = n => Math.round(n / 15) * 15;

export const COMIDAS = {
  desayuno: { nombre: 'Desayuno', tipo: 'desayuno', peso: 25 },
  mediamanana: { nombre: 'Media mañana', tipo: 'snack', peso: 8 },
  almuerzo: { nombre: 'Almuerzo', tipo: 'almuerzo', peso: 35 },
  onces: { nombre: 'Onces', tipo: 'snack', peso: 8 },
  cena: { nombre: 'Cena', tipo: 'cena', peso: 24 },
};

/**
 * Arma el horario del día a partir de la hora de despertar y de dormir.
 * - Desayuno: 30 min después de despertar.
 * - Cena: 3 h antes de dormir (y al menos 8 h después del desayuno).
 * - Almuerzo: un poco antes de la mitad entre los dos.
 * - Media mañana y onces solo si el hueco entre comidas pasa de 4 h.
 * `fijas` permite fijar la hora de alguna comida (p. ej. el almuerzo del trabajo).
 */
export function horario(despertar, dormir, meta, fijas = {}) {
  let fin = dormir;
  if (fin <= despertar) fin += 1440;
  const normal = m => (m < despertar ? m + 1440 : m);
  const fija = id => (fijas[id] != null ? normal(fijas[id]) : null);

  const desayuno = fija('desayuno') ?? cuarto(despertar + 30);
  const cena = fija('cena') ?? cuarto(Math.max(fin - 180, desayuno + 480));
  const almuerzo = fija('almuerzo') ?? cuarto(desayuno + (cena - desayuno) * 0.45);

  const lista = [
    { id: 'desayuno', min: desayuno },
    { id: 'almuerzo', min: almuerzo },
    { id: 'cena', min: cena },
  ];
  if (fija('mediamanana') != null || almuerzo - desayuno >= 240) {
    lista.push({ id: 'mediamanana', min: fija('mediamanana') ?? cuarto((desayuno + almuerzo) / 2) });
  }
  if (fija('onces') != null || cena - almuerzo >= 240) {
    lista.push({ id: 'onces', min: fija('onces') ?? cuarto((almuerzo + cena) / 2) });
  }
  lista.sort((a, b) => a.min - b.min);

  const total = lista.reduce((s, c) => s + COMIDAS[c.id].peso, 0);
  return lista.map(c => ({
    ...c,
    ...COMIDAS[c.id],
    kcal: redondear((meta * COMIDAS[c.id].peso) / total, 10),
  }));
}

/**
 * Cuántas calorías conviene usar en una comida, según lo que ya se comió hoy.
 * Si te pasaste antes, las comidas que faltan se achican en proporción (sin bajar de 120 kcal).
 */
export function presupuesto(comidas, idComida, consumidoPorComida, meta) {
  const comidaActual = comidas.find(c => c.id === idComida);
  if (!comidaActual) return 0;
  const comido = Object.values(consumidoPorComida).reduce((s, n) => s + n, 0);
  const restante = meta - comido;
  const pendientes = comidas.filter(c => !consumidoPorComida[c.id] || c.id === idComida);
  const objetivoPendiente = pendientes.reduce((s, c) => s + c.kcal, 0);
  const yaEnEsta = consumidoPorComida[idComida] || 0;
  const proporcion = objetivoPendiente > 0 ? (restante + yaEnEsta) / objetivoPendiente : 0;
  const valor = comidaActual.kcal * Math.min(1, proporcion) - yaEnEsta;
  return Math.max(120, redondear(valor, 10));
}

/** La comida que toca ahora: la primera sin registrar desde 90 min atrás en adelante. */
export function comidaActual(comidas, ahora, registradas) {
  const pendiente = comidas.find(c => !registradas.has(c.id) && c.min >= ahora - 90);
  if (pendiente) return pendiente;
  return comidas.findLast(c => c.min <= ahora) ?? comidas[0];
}
