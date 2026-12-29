import { useEffect, useState } from 'react';
import { esFechaISO, fechaLocal } from '../../utils/fechas.js';
import { useCalendarioLaboral } from '../../utils/calendarioLaboral.js';

const inputCls = 'w-full text-sm border border-slate-200 rounded-lg px-2 py-1.5 bg-white';
const labelCls = 'block text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1';
const corta = (iso) => fechaLocal(iso).toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' });

// Inicio, terminación y duración están ligados y cuentan solo días hábiles (lunes a viernes,
// sin festivos). Si eligen un día no laborable, se recorre al siguiente día hábil.
export default function RangoFechas({ inicio, fin, onChange, minInicio }) {
  const cal = useCalendarioLaboral(false);
  const rangoValido = esFechaISO(inicio) && esFechaISO(fin) && inicio <= fin;
  const [duracion, setDuracion] = useState(rangoValido ? String(cal.habilesEntre(inicio, fin)) : '');
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    if (rangoValido) setDuracion(String(cal.habilesEntre(inicio, fin)));
  }, [inicio, fin, rangoValido, cal]);

  const recorrer = (fecha) => {
    const habil = cal.siguienteHabil(fecha);
    return {
      fecha: habil,
      aviso: habil !== fecha ? `El ${corta(fecha)} no se trabaja (${cal.motivoInhabil(fecha)}); se recorrió al ${corta(habil)}.` : '',
    };
  };

  // Si la fecha que llega de inicio (por ejemplo, "hoy" en sábado) no es laborable, se recorre.
  useEffect(() => {
    if (esFechaISO(inicio) && !cal.esHabil(inicio)) {
      const r = recorrer(inicio);
      setAviso(r.aviso);
      onChange({ inicio: r.fecha, fin: esFechaISO(fin) && fin >= r.fecha ? cal.siguienteHabil(fin) : fin });
    }
    // Solo al abrir el selector.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cambiarInicio = (valor) => {
    if (!esFechaISO(valor)) {
      onChange({ inicio: valor, fin });
      return;
    }
    const r = recorrer(valor);
    setAviso(r.aviso);
    const dias = Number(duracion);
    const nuevoFin = dias >= 1 ? cal.finPorDuracion(r.fecha, dias) : esFechaISO(fin) && fin < r.fecha ? r.fecha : fin;
    onChange({ inicio: r.fecha, fin: nuevoFin });
  };

  const cambiarFin = (valor) => {
    if (!esFechaISO(valor)) {
      onChange({ inicio, fin: valor });
      return;
    }
    const r = recorrer(valor);
    setAviso(r.aviso);
    onChange({ inicio, fin: r.fecha });
  };

  const cambiarDuracion = (valor) => {
    setDuracion(valor);
    const dias = Number(valor);
    if (esFechaISO(inicio) && Number.isInteger(dias) && dias >= 1 && dias <= 500) {
      setAviso('');
      onChange({ inicio, fin: cal.finPorDuracion(inicio, dias) });
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 w-full">
      <label>
        <span className={labelCls}>Fecha de inicio</span>
        <input type="date" min={minInicio} value={inicio} onChange={(e) => cambiarInicio(e.target.value)} className={inputCls} />
      </label>
      <label>
        <span className={labelCls}>Fecha de terminación</span>
        <input
          type="date"
          min={esFechaISO(inicio) ? inicio : minInicio}
          value={fin}
          onChange={(e) => cambiarFin(e.target.value)}
          className={inputCls}
        />
      </label>
      <label>
        <span className={labelCls}>Duración (días hábiles)</span>
        <input
          type="number"
          min="1"
          max="500"
          placeholder="Ej. 5"
          value={duracion}
          onChange={(e) => cambiarDuracion(e.target.value)}
          className={inputCls}
        />
      </label>
      {aviso && <p className="sm:col-span-3 text-xs text-amber-700">{aviso}</p>}
      {esFechaISO(inicio) && esFechaISO(fin) && inicio > fin && (
        <p className="sm:col-span-3 text-xs text-red-600">La fecha de inicio no puede ser posterior a la de terminación.</p>
      )}
      <p className="sm:col-span-3 text-[11px] text-slate-400">Solo cuentan días hábiles: lunes a viernes, sin días festivos.</p>
    </div>
  );
}
