// Calendario laboral: lunes a viernes, sin festivos de ley ni los días que agregue la empresa.
// Mantener igual que frontend/src/utils/diasHabiles.js.

const DIA_MS = 86400000;
const pad = (n) => String(n).padStart(2, '0');
const aISO = (d) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
const aFecha = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};

function enesimoLunes(anio, mes, n) {
  const d = new Date(Date.UTC(anio, mes, 1));
  d.setUTCDate(1 + ((8 - d.getUTCDay()) % 7) + (n - 1) * 7);
  return aISO(d);
}

// Días de descanso obligatorio de la Ley Federal del Trabajo, artículo 74.
// No incluye los días de elecciones: esos se agregan como días de la empresa.
export function festivosDeLey(anio) {
  const lista = [
    { fecha: `${anio}-01-01`, descripcion: 'Año Nuevo' },
    { fecha: enesimoLunes(anio, 1, 1), descripcion: 'Día de la Constitución' },
    { fecha: enesimoLunes(anio, 2, 3), descripcion: 'Natalicio de Benito Juárez' },
    { fecha: `${anio}-05-01`, descripcion: 'Día del Trabajo' },
    { fecha: `${anio}-09-16`, descripcion: 'Día de la Independencia' },
    { fecha: enesimoLunes(anio, 10, 3), descripcion: 'Día de la Revolución' },
    { fecha: `${anio}-12-25`, descripcion: 'Navidad' },
  ];
  if (anio >= 2024 && (anio - 2024) % 6 === 0) {
    lista.push({ fecha: `${anio}-10-01`, descripcion: 'Transmisión del Poder Ejecutivo Federal' });
  }
  return lista.sort((a, b) => a.fecha.localeCompare(b.fecha));
}

// extras: días no laborables de la empresa, [{ fecha: 'YYYY-MM-DD', descripcion }].
export function crearCalendario(extras = []) {
  const deEmpresa = new Map(extras.map((e) => [e.fecha, e.descripcion]));
  const leyPorAnio = new Map();
  const deLey = (anio) => {
    if (!leyPorAnio.has(anio)) leyPorAnio.set(anio, new Map(festivosDeLey(anio).map((f) => [f.fecha, f.descripcion])));
    return leyPorAnio.get(anio);
  };

  const sumar = (iso, dias) => aISO(new Date(aFecha(iso).getTime() + dias * DIA_MS));

  // Por qué no se trabaja ese día (Sábado, Domingo, nombre del festivo) o null si es hábil.
  const motivoInhabil = (iso) => {
    const d = aFecha(iso);
    const dia = d.getUTCDay();
    if (dia === 6) return 'Sábado';
    if (dia === 0) return 'Domingo';
    return deLey(d.getUTCFullYear()).get(iso) || deEmpresa.get(iso) || null;
  };
  const esHabil = (iso) => !motivoInhabil(iso);

  const siguienteHabil = (iso) => {
    let x = iso;
    for (let i = 0; i < 60 && !esHabil(x); i++) x = sumar(x, 1);
    return x;
  };

  // Días hábiles de inicio a fin, contando los dos.
  const habilesEntre = (inicio, fin) => {
    let total = 0;
    for (let x = inicio; x <= fin; x = sumar(x, 1)) if (esHabil(x)) total++;
    return total;
  };

  // Fecha de terminación para una duración de n días hábiles que empieza en `inicio`.
  const finPorDuracion = (inicio, n) => {
    let x = siguienteHabil(inicio);
    for (let faltan = Math.max(1, n) - 1; faltan > 0;) {
      x = sumar(x, 1);
      if (esHabil(x)) faltan--;
    }
    return x;
  };

  return { motivoInhabil, esHabil, siguienteHabil, habilesEntre, finPorDuracion, sumar };
}
