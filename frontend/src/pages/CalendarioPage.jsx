import { useCallback, useEffect, useState } from 'react';
import { CalendarDays, GanttChartSquare, CalendarOff } from 'lucide-react';
import Layout from '../components/Layout/Layout.jsx';
import CalendarView from '../components/Solicitudes/CalendarView.jsx';
import GanttChart from '../components/Solicitudes/GanttChart.jsx';
import DiasNoLaborables from '../components/Solicitudes/DiasNoLaborables.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';

export default function CalendarioPage() {
  const { usuario } = useAuth();
  const esAdmin = usuario?.rol === 'admin';
  const [actividades, setActividades] = useState([]);
  const [vista, setVista] = useState('calendario');
  const [verDias, setVerDias] = useState(false);

  const cargar = useCallback(() => {
    api.get('/api/solicitudes/calendario').then(({ data }) => {
      setActividades(data.actividades);
    });
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const boton = (activo) =>
    `flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition ${
      activo ? 'bg-isp-navyDark text-white' : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-50'
    }`;

  return (
    <Layout>
      <h1 className="text-2xl font-bold text-isp-navy mb-3 sm:mb-1">Calendario y avance</h1>
      <p className="hidden sm:block text-sm text-slate-500 mb-4">
        Cada actividad en curso aparece en los días hábiles de su periodo (lunes a viernes, sin festivos); al completarse
        deja de mostrarse. Cambia a la vista de Gantt para ver el avance de cada actividad en el tiempo.
      </p>

      <div className="flex flex-wrap gap-2 mb-4">
        <button onClick={() => setVista('calendario')} className={boton(vista === 'calendario')}>
          <CalendarDays size={15} /> Calendario
        </button>
        <button onClick={() => setVista('gantt')} className={boton(vista === 'gantt')}>
          <GanttChartSquare size={15} /> Gantt
        </button>
        {esAdmin && (
          <button onClick={() => setVerDias((v) => !v)} className={`${boton(verDias)} sm:ml-auto`}>
            <CalendarOff size={15} /> Días no laborables
          </button>
        )}
      </div>

      {esAdmin && verDias && <DiasNoLaborables onCerrar={() => setVerDias(false)} onCambio={cargar} />}

      {vista === 'calendario' ? <CalendarView actividades={actividades} /> : <GanttChart actividades={actividades} />}
    </Layout>
  );
}
