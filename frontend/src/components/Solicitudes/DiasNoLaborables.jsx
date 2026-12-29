import { useCallback, useEffect, useState } from 'react';
import { CalendarOff, Plus, Trash2, X } from 'lucide-react';
import { api } from '../../api/client.js';
import { fechaLocal } from '../../utils/fechas.js';
import { recargarCalendarioLaboral } from '../../utils/calendarioLaboral.js';

const larga = (iso) => {
  const texto = fechaLocal(iso).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });
  return texto.charAt(0).toUpperCase() + texto.slice(1);
};

// Días festivos de ley (los calcula el sistema) y días que agrega la empresa.
export default function DiasNoLaborables({ onCerrar, onCambio }) {
  const [anio, setAnio] = useState(new Date().getFullYear());
  const [dias, setDias] = useState([]);
  const [fecha, setFecha] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    const { data } = await api.get(`/api/dias-inhabiles?desde=${anio}&hasta=${anio}`);
    setDias(data.dias);
  }, [anio]);

  useEffect(() => {
    cargar().catch(() => setError('No se pudieron cargar los días no laborables.'));
  }, [cargar]);

  const despuesDeCambiar = async () => {
    await Promise.all([cargar(), recargarCalendarioLaboral()]);
    onCambio?.();
  };

  const agregar = async (e) => {
    e.preventDefault();
    if (!fecha || !descripcion.trim() || guardando) return;
    setGuardando(true);
    setError('');
    setMensaje('');
    try {
      const { data } = await api.post('/api/dias-inhabiles', { fecha, descripcion: descripcion.trim() });
      setMensaje(
        data.recorridas
          ? `Se agregó. ${data.recorridas} actividad(es) con fecha ese día se recorrieron al siguiente día hábil.`
          : 'Se agregó.'
      );
      setFecha('');
      setDescripcion('');
      await despuesDeCambiar();
    } catch (err) {
      setError(err.response?.data?.detail || 'No se pudo agregar.');
    } finally {
      setGuardando(false);
    }
  };

  const quitar = async (dia) => {
    setError('');
    setMensaje('');
    try {
      await api.delete(`/api/dias-inhabiles/${dia}`);
      await despuesDeCambiar();
    } catch (err) {
      setError(err.response?.data?.detail || 'No se pudo quitar.');
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 mb-4">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-isp-navy">
            <CalendarOff size={18} /> Días no laborables
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Sábados y domingos no se trabajan. Los festivos de ley los calcula el sistema; aquí se agregan los que dé la empresa.
          </p>
        </div>
        <button onClick={onCerrar} className="text-slate-400 hover:text-slate-600 p-1" aria-label="Cerrar">
          <X size={18} />
        </button>
      </div>

      <div className="flex items-center gap-2 mb-3">
        <button onClick={() => setAnio((a) => a - 1)} className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50">‹</button>
        <span className="text-sm font-bold text-isp-navy w-12 text-center">{anio}</span>
        <button onClick={() => setAnio((a) => a + 1)} className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50">›</button>
      </div>

      <ul className="divide-y divide-slate-100 mb-4">
        {dias.map((d) => (
          <li key={`${d.origen}-${d.fecha}`} className="flex items-center gap-3 py-2 text-sm">
            <span className="w-40 sm:w-52 shrink-0 text-slate-600">{larga(d.fecha)}</span>
            <span className="flex-1 min-w-0 truncate text-slate-700">{d.descripcion}</span>
            {d.origen === 'ley' ? (
              <span className="shrink-0 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">Por ley</span>
            ) : (
              <button
                onClick={() => quitar(d.fecha)}
                title="Quitar"
                className="shrink-0 flex items-center gap-1 text-xs text-red-500 hover:text-red-700 px-2 py-1"
              >
                <Trash2 size={13} /> Quitar
              </button>
            )}
          </li>
        ))}
      </ul>

      <form onSubmit={agregar} className="flex flex-col sm:flex-row gap-2">
        <input
          type="date"
          value={fecha}
          onChange={(e) => setFecha(e.target.value)}
          className="text-sm border border-slate-200 rounded-lg px-2 py-2 bg-white"
          aria-label="Fecha"
        />
        <input
          value={descripcion}
          maxLength={150}
          onChange={(e) => setDescripcion(e.target.value)}
          placeholder="Motivo (ej. Jueves Santo)"
          className="flex-1 text-sm border border-slate-200 rounded-lg px-3 py-2 bg-white"
        />
        <button
          type="submit"
          disabled={guardando || !fecha || !descripcion.trim()}
          className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-isp-navyDark text-white text-sm font-semibold disabled:opacity-50"
        >
          <Plus size={15} /> {guardando ? 'Agregando…' : 'Agregar día'}
        </button>
      </form>
      {mensaje && <p className="text-xs text-emerald-700 mt-2">{mensaje}</p>}
      {error && <p className="text-xs text-red-600 mt-2">{error}</p>}
    </div>
  );
}
