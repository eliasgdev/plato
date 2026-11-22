# Plato

App web instalable (PWA) para organizar los horarios de comida y saber qué pedir cuando se come fuera de casa: tienda u Oxxo, corrientazo, panadería, comida rápida o cafetería.

- Calcula calorías y proteína del día (Mifflin-St Jeor con déficit moderado y piso mínimo).
- Arma el horario de comidas a partir de la hora de levantarse y de dormir; se puede fijar la hora de cualquier comida.
- Recomienda opciones concretas según el lugar y lo que queda del día, y lista qué evitar.
- Registro de comidas, agua y peso con gráfica. Calendario `.ics` con alarmas.
- Sin cuentas ni servidor: todo queda en `localStorage` del teléfono. Copia de seguridad en JSON.

```bash
npm test     # pruebas de cálculos y recomendaciones
npm start    # http://localhost:8080
```

Es una guía general y no reemplaza la consulta con un profesional de la salud.
