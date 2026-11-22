import { ACTIVIDAD, plan, horario, deHora, aHora, aHora12, presupuesto, comidaActual, categoriaImc, COMIDAS } from './calculos.js';
import { LUGARES, EVITAR, CONSEJOS, TAMANOS, OPCIONES, recomendar } from './comidas.js';
import { almacen, fechaLocal } from './almacen.js';
import { crearIcs } from './ics.js';

const $vista = document.getElementById('vista');
const $pestanas = document.getElementById('pestanas');
const $aviso = document.getElementById('aviso');

const estado = {
  vista: 'hoy',
  comida: null, // id de la comida elegida en "Qué como"
  lugar: localStorage.getItem('plato:lugar') || 'tienda',
  otraCosa: false,
  editarDespertar: false,
};

const num = n => Math.round(n).toLocaleString('es-CO');
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// El "día" empieza a las 4 a. m.: si comes a la 1 a. m. cuenta para el día anterior.
const fechaHoy = () => fechaLocal(new Date(Date.now() - 4 * 3600 * 1000));
function minutosAhora(despertar) {
  const d = new Date();
  const m = d.getHours() * 60 + d.getMinutes();
  return m < despertar - 180 ? m + 1440 : m;
}

function aviso(texto) {
  $aviso.textContent = texto;
  $aviso.classList.add('visible');
  clearTimeout(aviso.t);
  aviso.t = setTimeout(() => $aviso.classList.remove('visible'), 2600);
}

// ---------- Datos del día ----------

function contexto() {
  const perfil = almacen.perfil();
  const p = plan(perfil);
  const fecha = fechaHoy();
  const dia = almacen.dia(fecha);
  const despertar = dia.despertar ?? perfil.despertar;
  const comidas = horario(despertar, perfil.dormir, p.meta, almacen.fijas());
  const porComida = {};
  for (const r of dia.comidas) porComida[r.comida] = (porComida[r.comida] || 0) + r.kcal;
  const kcal = dia.comidas.reduce((s, r) => s + r.kcal, 0);
  const prot = dia.comidas.reduce((s, r) => s + (r.prot || 0), 0);
  return { perfil, p, fecha, dia, despertar, comidas, porComida, kcal, prot };
}

function registrar(comidaId, { nombre, kcal, prot = 0 }) {
  const { fecha, dia } = contexto();
  dia.comidas.push({ comida: comidaId, nombre, kcal, prot, hora: Date.now() });
  almacen.guardarDia(fecha, dia);
  aviso(`Registrado: ${nombre}`);
}

// ---------- Íconos (trazos simples) ----------

const icono = {
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l4 4 10-10"/></svg>',
  mas: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  menos: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>',
  x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  flecha: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
};

// ---------- Vista: bienvenida / perfil ----------

function formularioPerfil(perfil = {}, boton = 'Ver mi plan') {
  const v = (k, d = '') => esc(perfil[k] ?? d);
  return `
    <form id="form-perfil" class="formulario">
      <fieldset class="segmento">
        <legend>Sexo</legend>
        <label><input type="radio" name="sexo" value="m" ${perfil.sexo !== 'f' ? 'checked' : ''}><span>Hombre</span></label>
        <label><input type="radio" name="sexo" value="f" ${perfil.sexo === 'f' ? 'checked' : ''}><span>Mujer</span></label>
      </fieldset>
      <div class="fila-campos">
        <label class="campo"><span>Edad</span><input name="edad" type="number" inputmode="numeric" min="14" max="90" required value="${v('edad')}" placeholder="20"></label>
        <label class="campo"><span>Estatura (cm)</span><input name="altura" type="number" inputmode="numeric" min="130" max="220" required value="${v('altura')}" placeholder="172"></label>
        <label class="campo"><span>Peso (kg)</span><input name="peso" type="number" inputmode="decimal" step="0.1" min="35" max="300" required value="${v('peso')}" placeholder="95"></label>
      </div>
      <fieldset class="opciones-lista">
        <legend>¿Cuánto te mueves hoy en día?</legend>
        ${Object.entries(ACTIVIDAD).map(([id, a]) => `
          <label><input type="radio" name="actividad" value="${id}" ${(perfil.actividad ?? 'sedentario') === id ? 'checked' : ''}>
            <span><b>${a.texto}</b><small>${a.detalle}</small></span></label>`).join('')}
      </fieldset>
      <div class="fila-campos">
        <label class="campo"><span>Normalmente me levanto</span><input name="despertar" type="time" required value="${perfil.despertar != null ? aHora(perfil.despertar) : '06:00'}"></label>
        <label class="campo"><span>Normalmente me duermo</span><input name="dormir" type="time" required value="${perfil.dormir != null ? aHora(perfil.dormir) : '23:00'}"></label>
      </div>
      <button class="boton principal" type="submit">${boton}</button>
    </form>`;
}

function leerPerfil(form) {
  const d = new FormData(form);
  return {
    sexo: d.get('sexo'),
    edad: Number(d.get('edad')),
    altura: Number(d.get('altura')),
    peso: Number(d.get('peso')),
    actividad: d.get('actividad'),
    despertar: deHora(d.get('despertar')),
    dormir: deHora(d.get('dormir')),
    creado: almacen.perfil()?.creado ?? fechaHoy(),
    pesoInicial: almacen.perfil()?.pesoInicial ?? Number(d.get('peso')),
  };
}

function vistaBienvenida() {
  $pestanas.hidden = true;
  $vista.innerHTML = `
    <header class="cabeza">
      <p class="marca">Plato</p>
      <h1>Comer bien aunque comas en la calle</h1>
      <p class="tenue">Con estos datos calculo cuánto comer, a qué horas y qué pedir en la tienda, la panadería o el corrientazo. Todo se queda en tu celular.</p>
    </header>
    ${formularioPerfil()}`;
  document.getElementById('form-perfil').addEventListener('submit', e => {
    e.preventDefault();
    const perfil = leerPerfil(e.target);
    almacen.guardarPerfil(perfil);
    almacen.guardarPeso(fechaHoy(), perfil.peso);
    vistaPlan();
  });
}

function vistaPlan() {
  const { p, comidas, perfil } = contexto();
  $vista.innerHTML = `
    <header class="cabeza">
      <p class="marca">Tu plan</p>
      <h1><span class="grande">${num(p.meta)}</span> kcal al día</h1>
      <p class="tenue">Tu cuerpo gasta unas ${num(p.gasto)} kcal. Comiendo ${num(p.meta)} bajarías cerca de ${p.ritmo.toFixed(1).replace('.', ',')} kg por semana, sin pasar hambre.</p>
    </header>
    <dl class="datos">
      <div><dt>Proteína</dt><dd>${p.proteina} g al día</dd></div>
      <div><dt>IMC hoy</dt><dd>${p.imc.toFixed(1).replace('.', ',')} · ${categoriaImc(p.imc)}</dd></div>
      <div><dt>Agua</dt><dd>8 vasos o más</dd></div>
    </dl>
    <section>
      <h2>Tus horas de comida</h2>
      <ol class="horario-simple">
        ${comidas.map(c => `<li><time>${aHora12(c.min)}</time><span>${c.nombre}</span><small>~${num(c.kcal)} kcal</small></li>`).join('')}
      </ol>
      <p class="nota">Salen de tu hora de levantarte (${aHora12(perfil.despertar)}) y de dormir (${aHora12(perfil.dormir)}). Si el almuerzo es a una hora fija por el trabajo o la U, la cambias en Ajustes.</p>
    </section>
    <button class="boton principal" data-accion="empezar">Empezar</button>`;
}

// ---------- Vista: Hoy ----------

function vistaHoy() {
  const c = contexto();
  const { p, comidas, dia, porComida } = c;
  const restante = p.meta - c.kcal;
  const ahora = minutosAhora(c.despertar);
  const registradas = new Set(Object.keys(porComida));
  const actual = comidaActual(comidas, ahora, registradas);
  const pct = Math.min(100, (c.kcal / p.meta) * 100);
  const fechaTexto = new Date().toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });
  const consejo = CONSEJOS[(new Date().getDate() + new Date().getMonth() * 31) % CONSEJOS.length];

  const preguntaDespertar = dia.despertar == null || estado.editarDespertar
    ? `<div class="pregunta">
        <p>¿A qué hora te levantaste hoy?</p>
        <div class="acciones">
          <button class="boton" data-accion="desperte" data-hora="${c.perfil.despertar}">${aHora12(c.perfil.despertar)}</button>
          <button class="boton" data-accion="desperte-ahora">Ahora</button>
          <label class="boton boton-hora">Otra<input type="time" data-accion="desperte-otra" aria-label="Otra hora"></label>
        </div>
       </div>`
    : '';

  $vista.innerHTML = `
    <header class="cabeza">
      <p class="marca">${esc(fechaTexto)}</p>
      <h1>${restante >= 0 ? `Te quedan <span class="grande">${num(restante)}</span> kcal` : `Te pasaste <span class="grande pasado">${num(-restante)}</span> kcal`}</h1>
      <p class="tenue">Llevas ${num(c.kcal)} de ${num(p.meta)} · Proteína ${num(c.prot)} de ${p.proteina} g</p>
      <div class="barra" role="progressbar" aria-valuemin="0" aria-valuemax="${p.meta}" aria-valuenow="${c.kcal}"><i style="width:${pct}%" class="${restante < 0 ? 'pasado' : ''}"></i></div>
    </header>

    ${preguntaDespertar}

    <section>
      <div class="titulo-seccion">
        <h2>Comidas</h2>
        ${dia.despertar != null && !estado.editarDespertar ? `<button class="enlace" data-accion="cambiar-despertar">Me levanté a las ${aHora12(dia.despertar)}</button>` : ''}
      </div>
      <ol class="linea-tiempo">
        ${comidas.map(m => {
          const hecha = registradas.has(m.id);
          const esAhora = m.id === actual.id && !hecha;
          const pasada = !hecha && m.min < ahora - 90;
          const entradas = dia.comidas.map((r, i) => ({ ...r, i })).filter(r => r.comida === m.id);
          return `
          <li class="${hecha ? 'hecha' : ''} ${esAhora ? 'ahora' : ''} ${pasada ? 'pasada' : ''}">
            <button class="fila-comida" data-accion="abrir-comida" data-comida="${m.id}">
              <time>${aHora12(m.min)}</time>
              <span class="nombre">${m.nombre}${esAhora ? '<em>Ahora</em>' : ''}${pasada ? '<em class="gris">Sin registrar</em>' : ''}</span>
              <span class="kcal">${hecha ? `${num(porComida[m.id])}` : `~${num(m.kcal)}`}<small>kcal</small></span>
              ${icono.flecha}
            </button>
            ${entradas.length ? `<ul class="entradas">${entradas.map(r => `
              <li><span>${esc(r.nombre)}</span><span>${num(r.kcal)}</span>
                <button class="quitar" data-accion="quitar" data-indice="${r.i}" aria-label="Quitar ${esc(r.nombre)}">${icono.x}</button></li>`).join('')}</ul>` : ''}
          </li>`;
        }).join('')}
      </ol>
    </section>

    <section class="agua">
      <div>
        <h2>Agua</h2>
        <p class="tenue">${dia.agua} de 8 vasos</p>
      </div>
      <div class="vasos" aria-hidden="true">${Array.from({ length: 8 }, (_, i) => `<i class="${i < dia.agua ? 'lleno' : ''}"></i>`).join('')}</div>
      <div class="acciones">
        <button class="boton icono" data-accion="agua" data-delta="-1" aria-label="Quitar un vaso">${icono.menos}</button>
        <button class="boton icono principal" data-accion="agua" data-delta="1" aria-label="Agregar un vaso">${icono.mas}</button>
      </div>
    </section>

    <p class="consejo">${esc(consejo)}</p>`;
}

// ---------- Vista: Qué como ----------

function vistaComer() {
  const c = contexto();
  const { comidas, porComida, p } = c;
  const ahora = minutosAhora(c.despertar);
  const actual = comidas.find(m => m.id === estado.comida) ?? comidaActual(comidas, ahora, new Set(Object.keys(porComida)));
  estado.comida = actual.id;
  const tope = presupuesto(comidas, actual.id, porComida, p.meta);
  const opciones = recomendar({ lugar: estado.lugar, tipo: actual.tipo, presupuesto: tope });
  const yaComido = porComida[actual.id] || 0;

  $vista.innerHTML = `
    <header class="cabeza">
      <p class="marca">${aHora12(actual.min)}</p>
      <h1>${actual.nombre}</h1>
      <p class="tenue">${yaComido ? `Ya llevas ${num(yaComido)} kcal en esta comida. Si quieres algo más, hasta ~${num(tope)} kcal.` : `Para esta comida: hasta ~${num(tope)} kcal.`}</p>
    </header>

    <div class="chips" role="tablist" aria-label="Comida">
      ${comidas.map(m => `<button role="tab" aria-selected="${m.id === actual.id}" data-accion="elegir-comida" data-comida="${m.id}">${m.nombre}</button>`).join('')}
    </div>

    <h2 class="pequeno">¿Dónde estás?</h2>
    <div class="chips" role="tablist" aria-label="Lugar">
      ${Object.entries(LUGARES).map(([id, l]) => `<button role="tab" aria-selected="${id === estado.lugar}" data-accion="elegir-lugar" data-lugar="${id}">${l.corto}</button>`).join('')}
    </div>

    <section>
      <h2>Mejor opción en ${LUGARES[estado.lugar].nombre.toLowerCase()}</h2>
      <ul class="opciones">
        ${opciones.map((o, i) => `
          <li class="${i === 0 ? 'primera' : ''}">
            <div>
              <p class="nombre">${esc(o.nombre)}</p>
              <p class="detalle">${esc(o.detalle)}</p>
              <p class="cifras">${num(o.kcal)} kcal · ${o.prot} g proteína${o.cabe ? '' : ' · <span class="pasado">más de lo que te queda</span>'}</p>
            </div>
            <button class="boton ${i === 0 ? 'principal' : ''}" data-accion="comi" data-opcion="${o.id}">Lo comí</button>
          </li>`).join('')}
      </ul>
    </section>

    <section>
      ${estado.otraCosa ? `
        <h2>¿Qué comiste?</h2>
        <form id="form-otra" class="formulario">
          <label class="campo"><span>Nombre (opcional)</span><input name="nombre" maxlength="60" placeholder="Ej. arepa de choclo"></label>
          <fieldset class="opciones-lista">
            <legend>Más o menos de qué tamaño</legend>
            ${TAMANOS.map((t, i) => `<label><input type="radio" name="tamano" value="${t.id}" ${i === 1 ? 'checked' : ''}><span><b>${t.nombre} · ~${num(t.kcal)} kcal</b><small>${t.ejemplo}</small></span></label>`).join('')}
          </fieldset>
          <label class="campo"><span>O escribe las calorías si las sabes</span><input name="kcal" type="number" inputmode="numeric" min="0" max="5000" placeholder="Ej. 350"></label>
          <div class="acciones">
            <button class="boton principal" type="submit">Registrar</button>
            <button class="boton" type="button" data-accion="otra-cosa">Cancelar</button>
          </div>
        </form>`
      : `<button class="boton ancho" data-accion="otra-cosa">Comí otra cosa</button>`}
    </section>

    <section>
      <h2>Mejor evita</h2>
      <ul class="evitar">${EVITAR[estado.lugar].map(t => `<li>${esc(t)}</li>`).join('')}</ul>
    </section>`;

  document.getElementById('form-otra')?.addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(e.target);
    const tam = TAMANOS.find(t => t.id === d.get('tamano'));
    const kcal = Number(d.get('kcal')) || tam.kcal;
    const nombre = String(d.get('nombre') || '').trim().slice(0, 60) || tam.nombre;
    registrar(actual.id, { nombre, kcal, prot: 0 });
    estado.otraCosa = false;
    ir('hoy');
  });
}

// ---------- Vista: Progreso ----------

function graficaPeso(pesos) {
  if (pesos.length < 2) return '<p class="nota">Registra tu peso una vez por semana, en la mañana y en ayunas. Con dos registros aparece la gráfica.</p>';
  const W = 340, H = 150, m = 24;
  const kg = pesos.map(p => p.kg);
  const min = Math.floor(Math.min(...kg) - 1), max = Math.ceil(Math.max(...kg) + 1);
  const t0 = new Date(pesos[0].fecha).getTime(), t1 = new Date(pesos.at(-1).fecha).getTime() || t0 + 1;
  const x = f => m + ((new Date(f).getTime() - t0) / Math.max(t1 - t0, 1)) * (W - m * 2);
  const y = v => 10 + (1 - (v - min) / (max - min)) * (H - 30);
  const puntos = pesos.map(p => `${x(p.fecha).toFixed(1)},${y(p.kg).toFixed(1)}`).join(' ');
  const fecha = f => new Date(f + 'T12:00').toLocaleDateString('es-CO', { day: 'numeric', month: 'short' });
  return `
    <svg class="grafica" viewBox="0 0 ${W} ${H}" role="img" aria-label="Peso de ${pesos[0].kg} a ${pesos.at(-1).kg} kg">
      <line x1="${m}" x2="${W - m}" y1="${y(max)}" y2="${y(max)}" class="guia"/>
      <line x1="${m}" x2="${W - m}" y1="${y(min)}" y2="${y(min)}" class="guia"/>
      <text x="0" y="${y(max) + 4}">${max}</text><text x="0" y="${y(min) + 4}">${min}</text>
      <polyline points="${puntos}" class="linea"/>
      ${pesos.map(p => `<circle cx="${x(p.fecha)}" cy="${y(p.kg)}" r="3"/>`).join('')}
      <text x="${m}" y="${H - 2}">${fecha(pesos[0].fecha)}</text>
      <text x="${W - m}" y="${H - 2}" text-anchor="end">${fecha(pesos.at(-1).fecha)}</text>
    </svg>`;
}

function vistaProgreso() {
  const { perfil, p } = contexto();
  const pesos = almacen.pesos();
  const actual = pesos.at(-1)?.kg ?? perfil.peso;
  const cambio = actual - (perfil.pesoInicial ?? pesos[0]?.kg ?? actual);
  const dias = almacen.dias();
  const semana = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() - 4 * 3600 * 1000 - (6 - i) * 86400000);
    const f = fechaLocal(d);
    const kcal = (dias[f]?.comidas ?? []).reduce((s, r) => s + r.kcal, 0);
    return { f, kcal, letra: d.toLocaleDateString('es-CO', { weekday: 'narrow' }) };
  });
  const conRegistro = semana.filter(d => d.kcal > 0);
  const promedio = conRegistro.length ? conRegistro.reduce((s, d) => s + d.kcal, 0) / conRegistro.length : 0;
  const tope = Math.max(p.meta * 1.4, ...semana.map(d => d.kcal));
  let racha = 0;
  for (let i = 0; ; i++) {
    const f = fechaLocal(new Date(Date.now() - 4 * 3600 * 1000 - i * 86400000));
    if ((dias[f]?.comidas ?? []).length) racha++;
    else if (i > 0) break;
    if (i > 365) break;
  }

  $vista.innerHTML = `
    <header class="cabeza">
      <p class="marca">Progreso</p>
      <h1><span class="grande">${String(actual).replace('.', ',')}</span> kg</h1>
      <p class="tenue">${cambio < 0 ? `Has bajado ${Math.abs(cambio).toFixed(1).replace('.', ',')} kg desde que empezaste.` : cambio > 0 ? `${cambio.toFixed(1).replace('.', ',')} kg más que al empezar. Es normal que el peso suba y baje unos días; mira la tendencia.` : 'Este es tu punto de partida.'}</p>
    </header>

    <form id="form-peso" class="en-linea">
      <label class="campo"><span>Peso de hoy (kg)</span><input name="kg" type="number" inputmode="decimal" step="0.1" min="35" max="300" required placeholder="${actual}"></label>
      <button class="boton principal" type="submit">Guardar</button>
    </form>

    <section>${graficaPeso(pesos)}</section>

    <section>
      <h2>Últimos 7 días</h2>
      <p class="tenue">${conRegistro.length ? `Promedio ${num(promedio)} kcal en los días que registraste (meta ${num(p.meta)}).` : 'Aún no hay comidas registradas.'}${racha > 1 ? ` Llevas ${racha} días seguidos registrando.` : ''}</p>
      <div class="barras" role="img" aria-label="Calorías por día">
        <span class="meta-linea" style="bottom:${(p.meta / tope) * 100}%"></span>
        ${semana.map(d => `<div><i style="height:${(d.kcal / tope) * 100}%" class="${d.kcal > p.meta * 1.1 ? 'pasado' : ''}"></i><small>${d.letra}</small></div>`).join('')}
      </div>
    </section>

    <dl class="datos">
      <div><dt>IMC</dt><dd>${p.imc.toFixed(1).replace('.', ',')} · ${categoriaImc(p.imc)}</dd></div>
      <div><dt>Meta diaria</dt><dd>${num(p.meta)} kcal · ${p.proteina} g proteína</dd></div>
      <div><dt>Ritmo esperado</dt><dd>~${p.ritmo.toFixed(1).replace('.', ',')} kg por semana</dd></div>
    </dl>`;

  document.getElementById('form-peso').addEventListener('submit', e => {
    e.preventDefault();
    const kg = Number(new FormData(e.target).get('kg'));
    almacen.guardarPeso(fechaHoy(), kg);
    // El plan se recalcula con el peso nuevo.
    almacen.guardarPerfil({ ...almacen.perfil(), peso: kg });
    aviso('Peso guardado. Tu meta se ajustó.');
    render();
  });
}

// ---------- Vista: Ajustes ----------

function vistaAjustes() {
  const { perfil, comidas } = contexto();
  const fijas = almacen.fijas();
  const permiso = 'Notification' in window ? Notification.permission : 'no';
  $vista.innerHTML = `
    <header class="cabeza">
      <p class="marca">Ajustes</p>
      <h1>Tus datos</h1>
    </header>
    ${formularioPerfil(perfil, 'Guardar cambios')}

    <section>
      <h2>Horas fijas</h2>
      <p class="tenue">Si alguna comida tiene hora fija (el almuerzo del trabajo, la pausa entre clases), ponla aquí. Las demás se acomodan solas.</p>
      <ul class="horas-fijas">
        ${Object.entries(COMIDAS).map(([id, m]) => {
          const calculada = comidas.find(c => c.id === id);
          return `<li><span>${m.nombre}</span>
            <input type="time" data-fija="${id}" value="${fijas[id] != null ? aHora(fijas[id]) : ''}" aria-label="Hora fija de ${m.nombre}">
            <small>${fijas[id] != null ? `<button class="enlace" data-accion="soltar" data-comida="${id}">Automática</button>` : calculada ? `Auto: ${aHora12(calculada.min)}` : 'No toca'}</small></li>`;
        }).join('')}
      </ul>
    </section>

    <section>
      <h2>Recordatorios</h2>
      <p class="tenue">Las alarmas más seguras son las del calendario: descarga el archivo y ábrelo con tu app de calendario. Las notificaciones de la app solo llegan mientras está abierta o recién usada.</p>
      <div class="acciones">
        <button class="boton principal" data-accion="ics">Descargar calendario</button>
        <button class="boton" data-accion="notificaciones" ${permiso === 'granted' || permiso === 'no' ? 'disabled' : ''}>${permiso === 'granted' ? 'Notificaciones activas' : permiso === 'no' ? 'Sin notificaciones' : 'Activar notificaciones'}</button>
      </div>
    </section>

    <section>
      <h2>Copia de seguridad</h2>
      <p class="tenue">Tus datos viven solo en este celular. Si borras el navegador se pierden, así que guarda una copia de vez en cuando.</p>
      <div class="acciones">
        <button class="boton" data-accion="exportar">Guardar copia</button>
        <label class="boton">Restaurar<input type="file" accept="application/json" id="importar" hidden></label>
        <button class="boton peligro" data-accion="borrar">Borrar todo</button>
      </div>
    </section>

    <p class="nota">Plato es una guía general, no reemplaza a un médico o nutricionista. Si tienes alguna condición (diabetes, presión alta, tiroides) o tomas medicamentos, consúltalo antes de bajar calorías.</p>`;

  document.getElementById('form-perfil').addEventListener('submit', e => {
    e.preventDefault();
    const nuevo = leerPerfil(e.target);
    if (nuevo.peso !== perfil.peso) almacen.guardarPeso(fechaHoy(), nuevo.peso);
    almacen.guardarPerfil(nuevo);
    aviso('Guardado. Tu plan se recalculó.');
    render();
  });
  $vista.querySelectorAll('[data-fija]').forEach(input => input.addEventListener('change', () => {
    const f = almacen.fijas();
    if (input.value) f[input.dataset.fija] = deHora(input.value);
    else delete f[input.dataset.fija];
    almacen.guardarFijas(f);
    render();
  }));
  document.getElementById('importar').addEventListener('change', async e => {
    try {
      almacen.importar(JSON.parse(await e.target.files[0].text()));
      aviso('Copia restaurada');
      render();
    } catch {
      aviso('Ese archivo no es una copia de Plato');
    }
  });
}

// ---------- Recordatorios con la app abierta ----------

let temporizador;
function programarRecordatorio() {
  clearTimeout(temporizador);
  if (!almacen.perfil() || !('Notification' in window) || Notification.permission !== 'granted') return;
  const { comidas, porComida, despertar } = contexto();
  const ahora = minutosAhora(despertar);
  const siguiente = comidas.find(c => c.min > ahora && !porComida[c.id]);
  if (!siguiente) return;
  temporizador = setTimeout(async () => {
    const reg = await navigator.serviceWorker?.ready;
    const texto = { body: `~${siguiente.kcal} kcal. Toca para ver qué pedir.`, icon: 'icons/icono-192.png', tag: 'plato-comida', data: { comida: siguiente.id } };
    if (reg) reg.showNotification(`Hora de: ${siguiente.nombre}`, texto);
    else new Notification(`Hora de: ${siguiente.nombre}`, texto);
    programarRecordatorio();
  }, (siguiente.min - ahora) * 60000);
}

// ---------- Navegación y acciones ----------

function descargar(nombre, contenido, tipo) {
  const url = URL.createObjectURL(new Blob([contenido], { type: tipo }));
  const a = Object.assign(document.createElement('a'), { href: url, download: nombre });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function ir(vista) {
  estado.vista = vista;
  if (vista !== 'comer') estado.otraCosa = false;
  history.replaceState(null, '', `#${vista}`);
  render();
  window.scrollTo(0, 0);
}

function render() {
  if (!almacen.perfil()) return vistaBienvenida();
  $pestanas.hidden = false;
  $pestanas.querySelectorAll('button').forEach(b => b.setAttribute('aria-current', b.dataset.vista === estado.vista ? 'page' : 'false'));
  ({ hoy: vistaHoy, comer: vistaComer, progreso: vistaProgreso, ajustes: vistaAjustes })[estado.vista]();
  programarRecordatorio();
}

$pestanas.addEventListener('click', e => {
  const b = e.target.closest('button[data-vista]');
  if (!b) return;
  if (b.dataset.vista === 'comer') estado.comida = null;
  ir(b.dataset.vista);
});

function guardarDespertar(min) {
  const { fecha, dia } = contexto();
  dia.despertar = min;
  almacen.guardarDia(fecha, dia);
  estado.editarDespertar = false;
  render();
}

$vista.addEventListener('change', e => {
  if (e.target.dataset.accion === 'desperte-otra' && e.target.value) guardarDespertar(deHora(e.target.value));
});

$vista.addEventListener('click', async e => {
  const b = e.target.closest('[data-accion]');
  if (!b || b.tagName === 'INPUT') return;
  const { accion } = b.dataset;
  switch (accion) {
    case 'empezar': return ir('hoy');
    case 'desperte': return guardarDespertar(Number(b.dataset.hora));
    case 'desperte-ahora': {
      const d = new Date();
      return guardarDespertar(d.getHours() * 60 + d.getMinutes());
    }
    case 'cambiar-despertar': estado.editarDespertar = true; return render();
    case 'abrir-comida': estado.comida = b.dataset.comida; return ir('comer');
    case 'elegir-comida': estado.comida = b.dataset.comida; estado.otraCosa = false; return render();
    case 'elegir-lugar':
      estado.lugar = b.dataset.lugar;
      localStorage.setItem('plato:lugar', estado.lugar);
      return render();
    case 'comi': {
      const o = OPCIONES.find(x => x.id === b.dataset.opcion);
      registrar(estado.comida, { nombre: o.nombre, kcal: o.kcal, prot: o.prot });
      return ir('hoy');
    }
    case 'otra-cosa': estado.otraCosa = !estado.otraCosa; return render();
    case 'quitar': {
      const { fecha, dia } = contexto();
      dia.comidas.splice(Number(b.dataset.indice), 1);
      almacen.guardarDia(fecha, dia);
      return render();
    }
    case 'agua': {
      const { fecha, dia } = contexto();
      dia.agua = Math.max(0, Math.min(16, dia.agua + Number(b.dataset.delta)));
      almacen.guardarDia(fecha, dia);
      return render();
    }
    case 'soltar': {
      const f = almacen.fijas();
      delete f[b.dataset.comida];
      almacen.guardarFijas(f);
      return render();
    }
    case 'ics': {
      const { comidas } = contexto();
      return descargar('plato-comidas.ics', crearIcs(comidas), 'text/calendar');
    }
    case 'notificaciones': {
      const r = await Notification.requestPermission();
      aviso(r === 'granted' ? 'Listo, te aviso a la hora de cada comida' : 'No se activaron las notificaciones');
      return render();
    }
    case 'exportar':
      return descargar(`plato-copia-${fechaHoy()}.json`, JSON.stringify(almacen.exportar(), null, 2), 'application/json');
    case 'borrar':
      if (confirm('¿Borrar perfil, comidas y pesos de este celular? No se puede deshacer.')) {
        almacen.borrarTodo();
        estado.vista = 'hoy';
        render();
      }
      return;
  }
});

// Al volver a la app (p. ej. al otro día) se refresca la vista.
document.addEventListener('visibilitychange', () => { if (!document.hidden && estado.vista === 'hoy') render(); });

const inicial = location.hash.slice(1);
if (['hoy', 'comer', 'progreso', 'ajustes'].includes(inicial)) estado.vista = inicial;
render();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
