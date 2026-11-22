// Todo se guarda en el teléfono (localStorage). Nada sale del dispositivo.
const PREFIJO = 'plato:';

function leer(clave, porDefecto) {
  try {
    const crudo = localStorage.getItem(PREFIJO + clave);
    return crudo == null ? porDefecto : JSON.parse(crudo);
  } catch {
    return porDefecto;
  }
}

function guardar(clave, valor) {
  localStorage.setItem(PREFIJO + clave, JSON.stringify(valor));
}

export const almacen = {
  perfil: () => leer('perfil', null),
  guardarPerfil: p => guardar('perfil', p),
  fijas: () => leer('fijas', {}),
  guardarFijas: f => guardar('fijas', f),
  dias: () => leer('dias', {}),
  dia(fecha) {
    return leer('dias', {})[fecha] ?? { comidas: [], agua: 0 };
  },
  guardarDia(fecha, dia) {
    const dias = leer('dias', {});
    dias[fecha] = dia;
    guardar('dias', dias);
  },
  pesos: () => leer('pesos', []),
  guardarPeso(fecha, kg) {
    const pesos = leer('pesos', []).filter(p => p.fecha !== fecha);
    pesos.push({ fecha, kg });
    pesos.sort((a, b) => a.fecha.localeCompare(b.fecha));
    guardar('pesos', pesos);
  },
  exportar() {
    return { version: 1, exportado: new Date().toISOString(), perfil: this.perfil(), fijas: this.fijas(), dias: this.dias(), pesos: this.pesos() };
  },
  importar(datos) {
    if (!datos || datos.version !== 1 || typeof datos !== 'object') throw new Error('Archivo no válido');
    if (datos.perfil) guardar('perfil', datos.perfil);
    guardar('fijas', datos.fijas ?? {});
    guardar('dias', datos.dias ?? {});
    guardar('pesos', Array.isArray(datos.pesos) ? datos.pesos : []);
  },
  borrarTodo() {
    Object.keys(localStorage).filter(k => k.startsWith(PREFIJO)).forEach(k => localStorage.removeItem(k));
  },
};

export function fechaLocal(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
