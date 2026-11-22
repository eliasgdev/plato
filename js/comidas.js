// Qué pedir según dónde estés. Las calorías son aproximadas (porciones típicas en Colombia).

export const LUGARES = {
  tienda: { nombre: 'Tienda o Oxxo', corto: 'Tienda' },
  corrientazo: { nombre: 'Corrientazo o restaurante', corto: 'Restaurante' },
  panaderia: { nombre: 'Panadería', corto: 'Panadería' },
  rapida: { nombre: 'Comida rápida', corto: 'Rápida' },
  cafeteria: { nombre: 'Cafetería de la U o del trabajo', corto: 'Cafetería' },
  casa: { nombre: 'En casa', corto: 'Casa' },
};

// tipos: desayuno, snack, almuerzo, cena
export const OPCIONES = [
  // ---- Tienda / Oxxo ----
  { id: 'yogur-banano', nombre: 'Yogur griego natural + un banano', detalle: 'Griego sin azúcar, de 150 g. Llena más que el yogur dulce normal.', kcal: 230, prot: 15, lugares: ['tienda', 'cafeteria', 'casa'], tipos: ['desayuno', 'snack'] },
  { id: 'huevos-cocidos', nombre: '2 huevos cocidos + tinto sin azúcar', detalle: 'Varias tiendas los tienen listos en la nevera.', kcal: 160, prot: 13, lugares: ['tienda', 'cafeteria', 'casa'], tipos: ['desayuno', 'snack'] },
  { id: 'sanduche-pollo', nombre: 'Sánduche de pollo o pavo empacado', detalle: 'Mejor en pan integral. Sin paquete de papas al lado.', kcal: 320, prot: 20, lugares: ['tienda', 'cafeteria'], tipos: ['desayuno', 'almuerzo', 'cena'] },
  { id: 'atun-galletas', nombre: 'Atún en agua + galletas de soda', detalle: 'Una lata y 4 galletas. Si hay tomate o pepino, agrégalo.', kcal: 280, prot: 27, lugares: ['tienda', 'casa'], tipos: ['almuerzo', 'cena', 'snack'] },
  { id: 'barra-proteina', nombre: 'Barra de proteína', detalle: 'Revisa la etiqueta: 15 g de proteína o más y menos de 220 kcal.', kcal: 200, prot: 18, lugares: ['tienda'], tipos: ['snack'] },
  { id: 'bebida-proteina', nombre: 'Bebida láctea alta en proteína', detalle: 'Las que dicen 15 g de proteína o más por botella.', kcal: 180, prot: 20, lugares: ['tienda'], tipos: ['desayuno', 'snack'] },
  { id: 'mani', nombre: 'Maní sin sal, paquete pequeño', detalle: 'Uno solo, de 30 a 40 g. Es sano pero muy calórico.', kcal: 200, prot: 9, lugares: ['tienda', 'cafeteria'], tipos: ['snack'] },
  { id: 'fruta', nombre: 'Una fruta entera', detalle: 'Manzana, banano, pera o mandarina.', kcal: 90, prot: 1, lugares: ['tienda', 'cafeteria', 'panaderia', 'casa', 'corrientazo', 'rapida'], tipos: ['snack', 'desayuno'] },
  { id: 'queso-fruta', nombre: 'Queso en tajadas o cuajada + una fruta', detalle: 'Dos o tres tajadas, no el paquete completo.', kcal: 220, prot: 12, lugares: ['tienda', 'casa'], tipos: ['snack', 'desayuno'] },
  { id: 'leche-banano', nombre: 'Leche descremada (400 ml) + un banano', detalle: 'Deslactosada si te cae mejor.', kcal: 250, prot: 13, lugares: ['tienda', 'casa'], tipos: ['desayuno', 'snack'] },
  { id: 'wrap-nevera', nombre: 'Wrap o ensalada de pollo de nevera', detalle: 'La salsa aparte: usa la mitad.', kcal: 380, prot: 25, lugares: ['tienda', 'cafeteria'], tipos: ['almuerzo', 'cena'] },
  { id: 'avena-caja', nombre: 'Avena en caja sin azúcar añadida', detalle: 'La de 250 ml. Las "tradicionales" traen mucha azúcar.', kcal: 180, prot: 7, lugares: ['tienda'], tipos: ['desayuno', 'snack'] },

  // ---- Corrientazo / restaurante ----
  { id: 'corrientazo-armado', nombre: 'Menú del día bien armado', detalle: 'Proteína asada, ensalada doble, media porción de arroz y un cucharón de fríjol o lenteja. Pide "sin papa ni plátano frito".', kcal: 620, prot: 42, lugares: ['corrientazo', 'cafeteria'], tipos: ['almuerzo'] },
  { id: 'sopa-proteina', nombre: 'Sopa de verduras + proteína asada + ensalada', detalle: 'La sopa en vez del arroz. Buena para cenar en restaurante.', kcal: 520, prot: 38, lugares: ['corrientazo'], tipos: ['almuerzo', 'cena'] },
  { id: 'pescado-asado', nombre: 'Pescado asado + ensalada + un patacón', detalle: 'Asado o al vapor, no frito. Un patacón o media de arroz, no los dos.', kcal: 560, prot: 40, lugares: ['corrientazo'], tipos: ['almuerzo', 'cena'] },
  { id: 'pechuga-papa', nombre: 'Pechuga a la plancha + ensalada + una papa cocida', detalle: 'Casi todos los restaurantes la tienen aunque no esté en el menú.', kcal: 450, prot: 42, lugares: ['corrientazo', 'cafeteria'], tipos: ['almuerzo', 'cena'] },
  { id: 'sopa-seco', nombre: 'Sopa del día + seco con un solo carbohidrato', detalle: 'Si el menú trae arroz, papa y plátano, quédate con uno y pide más ensalada.', kcal: 720, prot: 36, lugares: ['corrientazo', 'cafeteria'], tipos: ['almuerzo'] },

  // ---- Panadería ----
  { id: 'pericos-arepa', nombre: 'Huevos pericos + una arepa pequeña + tinto', detalle: 'Dos huevos. Tinto o café sin azúcar.', kcal: 380, prot: 16, lugares: ['panaderia', 'cafeteria', 'casa', 'corrientazo'], tipos: ['desayuno', 'cena'] },
  { id: 'changua', nombre: 'Changua + una tostada', detalle: 'Caldo con leche y huevo: llena y es liviana.', kcal: 300, prot: 16, lugares: ['panaderia', 'corrientazo'], tipos: ['desayuno', 'cena'] },
  { id: 'almojabana-cafe', nombre: 'Una almojábana + café con leche pequeño', detalle: 'Sin azúcar. Solo una: es la mejor del mostrador porque trae queso.', kcal: 310, prot: 11, lugares: ['panaderia'], tipos: ['desayuno', 'snack'] },
  { id: 'sanduche-panaderia', nombre: 'Sánduche de jamón y queso sencillo', detalle: 'Sin salsas. Con jugo en agua sin azúcar o agua.', kcal: 380, prot: 18, lugares: ['panaderia', 'cafeteria'], tipos: ['desayuno', 'almuerzo', 'cena'] },
  { id: 'caldo-costilla', nombre: 'Caldo de costilla pequeño + una arepa', detalle: 'Desayuno fuerte para días largos.', kcal: 400, prot: 22, lugares: ['panaderia'], tipos: ['desayuno'] },
  { id: 'salpicon', nombre: 'Salpicón o fruta picada sin helado', detalle: 'Sin crema, sin leche condensada.', kcal: 160, prot: 2, lugares: ['panaderia', 'cafeteria'], tipos: ['snack'] },
  { id: 'yogur-fruta-pan', nombre: 'Yogur con fruta picada', detalle: 'Pide el yogur natural si lo tienen.', kcal: 220, prot: 8, lugares: ['panaderia', 'cafeteria'], tipos: ['snack', 'desayuno'] },

  // ---- Comida rápida ----
  { id: 'pollo-asado', nombre: '1/4 de pollo asado sin piel + ensalada + papa cocida', detalle: 'Quitarle la piel ahorra unas 150 kcal. Cambia las papas fritas por la cocida o una arepa.', kcal: 480, prot: 42, lugares: ['rapida'], tipos: ['almuerzo', 'cena'] },
  { id: 'sub-pollo', nombre: 'Sánduche de 15 cm de pollo en pan integral', detalle: 'Todas las verduras. Mostaza o sin salsa.', kcal: 380, prot: 25, lugares: ['rapida'], tipos: ['almuerzo', 'cena'] },
  { id: 'hamburguesa-sencilla', nombre: 'Hamburguesa sencilla sin papas', detalle: 'Una sola carne. Con agua o gaseosa cero.', kcal: 520, prot: 28, lugares: ['rapida'], tipos: ['almuerzo', 'cena'] },
  { id: 'bowl', nombre: 'Bowl o burrito sin tortilla', detalle: 'Pollo, fríjol, media porción de arroz, verduras y pico de gallo. Sin queso fundido ni crema.', kcal: 560, prot: 38, lugares: ['rapida'], tipos: ['almuerzo', 'cena'] },
  { id: 'pizza-dos', nombre: '2 porciones de pizza de masa delgada + ensalada', detalle: 'Pollo o jamón. Máximo dos, sin borde relleno.', kcal: 550, prot: 25, lugares: ['rapida'], tipos: ['almuerzo', 'cena'] },
  { id: 'pincho', nombre: 'Pincho de pollo + una arepa pequeña', detalle: 'Sin salsa rosada encima.', kcal: 420, prot: 35, lugares: ['rapida'], tipos: ['almuerzo', 'cena'] },
  { id: 'wrap-plancha', nombre: 'Wrap de pollo a la plancha', detalle: 'Pide el pollo a la plancha, no apanado.', kcal: 450, prot: 30, lugares: ['rapida', 'cafeteria'], tipos: ['almuerzo', 'cena'] },

  { id: 'desayuno-rapida', nombre: 'Sánduche de desayuno con huevo, sin papa', detalle: 'El sencillo, sin tocineta extra ni papa hash. Café sin azúcar.', kcal: 350, prot: 17, lugares: ['rapida'], tipos: ['desayuno'] },

  // ---- Cafetería ----
  { id: 'arepa-huevo', nombre: 'Arepa con queso y huevo + tinto', detalle: 'Una arepa, sin mantequilla encima.', kcal: 380, prot: 18, lugares: ['cafeteria', 'panaderia'], tipos: ['desayuno'] },
  { id: 'empanada-fruta', nombre: 'Una empanada + una fruta', detalle: 'Mejor horneada. Si solo hay frita, una, no tres.', kcal: 300, prot: 8, lugares: ['cafeteria'], tipos: ['snack'] },
  { id: 'tinto', nombre: 'Tinto o aromática sin azúcar', detalle: 'Para cuando es ansiedad o sueño, no hambre.', kcal: 5, prot: 0, lugares: ['cafeteria', 'panaderia', 'tienda', 'casa', 'corrientazo', 'rapida'], tipos: ['snack'] },

  // ---- Casa ----
  { id: 'huevos-casa', nombre: '3 huevos revueltos con tomate y cebolla + arepa + fruta', detalle: 'Con poquito aceite.', kcal: 450, prot: 21, lugares: ['casa'], tipos: ['desayuno', 'cena'] },
  { id: 'avena-casa', nombre: 'Avena en hojuelas con leche, banano y canela', detalle: 'Media taza de avena. Sin azúcar: el banano ya endulza.', kcal: 380, prot: 15, lugares: ['casa'], tipos: ['desayuno'] },
  { id: 'proteina-arroz', nombre: 'Pollo o carne (150 g) + una taza de arroz + ensalada', detalle: 'Mide el arroz con una taza, no a ojo.', kcal: 600, prot: 45, lugares: ['casa'], tipos: ['almuerzo', 'cena'] },
  { id: 'atun-verduras', nombre: 'Atún con verduras salteadas + una arepa', detalle: 'Cena rápida de 10 minutos.', kcal: 350, prot: 30, lugares: ['casa'], tipos: ['cena', 'almuerzo'] },
  { id: 'lentejas', nombre: 'Lentejas o fríjoles + media de arroz + ensalada + huevo', detalle: 'Una taza de grano. Llena mucho y es barato.', kcal: 550, prot: 28, lugares: ['casa'], tipos: ['almuerzo'] },
];

export const EVITAR = {
  tienda: [
    'Gaseosa normal o té frío: una botella de 400 ml son unas 170 kcal de azúcar.',
    'Jugos de caja: casi tanta azúcar como la gaseosa.',
    'Perro caliente o empanadas del calentador.',
    'Papas, chitos y demás paquetes.',
    'Ponqués, galletas dulces y chocolatinas.',
    'Café grande con leche entera y azúcar.',
  ],
  corrientazo: [
    'Doble carbohidrato: arroz, papa, plátano y arepa en el mismo plato.',
    'Chicharrón, carne apanada o bandeja paisa como algo de diario.',
    'El jugo del menú con azúcar. Pídelo sin azúcar o toma agua.',
    'Sopa espesa más el seco completo.',
  ],
  panaderia: [
    'Buñuelos, pandeyucas y pandebonos en serie: cada uno ronda 150 a 200 kcal.',
    'Croissant, roscón y mantecada.',
    'Chocolate con azúcar y queso.',
    'Gaseosa con el pan.',
  ],
  rapida: [
    'Agrandar el combo.',
    'Papas fritas y aros de cebolla.',
    'Salsas: un sobre de rosada o mayonesa suma más de 100 kcal.',
    'Salchipapa y picadas.',
    'Malteadas y bebidas con azúcar.',
  ],
  cafeteria: [
    'Empanadas fritas de a tres.',
    'Papitas con gaseosa entre clases.',
    'Pasteles de hojaldre.',
    'Café con mucha azúcar.',
  ],
  casa: [
    'Comer directo de la olla o del paquete: no sabes cuánto comes.',
    'Fritar todo. Mejor plancha, horno o freidora de aire.',
    'Cenar justo antes de dormir.',
  ],
};

export const CONSEJOS = [
  'Si te da hambre fuera de horario, toma un vaso de agua o un tinto y espera 10 minutos.',
  'Lleva una fruta o un maní pequeño en el morral: evita caer en la panadería.',
  'Empieza el plato por la proteína y la ensalada. El arroz, al final.',
  'Dormir menos de 6 horas sube el hambre al día siguiente.',
  'Caminar 30 minutos al día cuenta mucho mientras vuelves al gimnasio.',
  'La gaseosa cero no rompe la dieta. La normal sí.',
  'No te saltes el desayuno para "ahorrar": en la tarde se paga doble.',
  'Pide la salsa aparte y usa la mitad.',
  'Un día malo no daña la semana. Sigue con la siguiente comida.',
];

/**
 * Ordena las opciones del lugar para el tipo de comida, prefiriendo las que
 * caben en el presupuesto y tienen más proteína por caloría.
 */
export function recomendar({ lugar, tipo, presupuesto, limite = 5 }) {
  const candidatas = OPCIONES.filter(o => o.lugares.includes(lugar) && o.tipos.includes(tipo));
  const puntuar = o => {
    const densidad = (o.prot * 4) / Math.max(o.kcal, 1); // fracción de calorías que viene de proteína
    const ajuste = 1 - Math.abs(o.kcal - presupuesto * 0.85) / Math.max(presupuesto, 1);
    const pasada = o.kcal > presupuesto * 1.15 ? 1.5 : 0;
    return densidad * 1.2 + ajuste - pasada;
  };
  return candidatas
    .map(o => ({ ...o, cabe: o.kcal <= presupuesto * 1.15, puntaje: puntuar(o) }))
    .sort((a, b) => b.puntaje - a.puntaje)
    .slice(0, limite);
}

// Tamaños para registrar algo que no está en la lista sin saber las calorías.
export const TAMANOS = [
  { id: 'ligero', nombre: 'Algo ligero', ejemplo: 'Fruta, yogur, galletas', kcal: 200 },
  { id: 'normal', nombre: 'Comida normal', ejemplo: 'Sánduche, arepa con huevo', kcal: 450 },
  { id: 'grande', nombre: 'Plato grande', ejemplo: 'Corrientazo completo, hamburguesa con papas', kcal: 800 },
  { id: 'exceso', nombre: 'Me pasé', ejemplo: 'Combo agrandado, pizza, bandeja paisa', kcal: 1200 },
];
