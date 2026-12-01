import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Send, Check, CheckCircle2, UserRound, Building2, PlusCircle, ListChecks } from 'lucide-react';
import { api } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import SelectorFotos from '../UI/SelectorFotos.jsx';
import { OPCIONES_PRIORIDAD } from '../UI/Badge.jsx';

const MAX_FOTOS = 5;
const MAX_TEXTO = 2000;

const AYUDA_PRIORIDAD = {
  alta: 'Hay riesgo para las personas o detiene el trabajo.',
  media: 'Afecta el trabajo, pero puede esperar unos días.',
  baja: 'Es una mejora o un detalle sin urgencia.',
};

const PRIORIDAD_ACTIVA = {
  alta: { caja: 'border-rose-300 bg-rose-50 ring-2 ring-rose-200', texto: 'text-rose-700' },
  media: { caja: 'border-amber-300 bg-amber-50 ring-2 ring-amber-200', texto: 'text-amber-700' },
  baja: { caja: 'border-sky-300 bg-sky-50 ring-2 ring-sky-200', texto: 'text-sky-700' },
};

const inputCls =
  'w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-700 focus:outline-none focus:bg-white focus:ring-2 focus:ring-isp-teal/30 focus:border-isp-teal transition';

function Paso({ numero, titulo, ayuda, listo, ultimo = false, children }) {
  return (
    <section className="flex gap-3 sm:gap-4">
      <div className="flex flex-col items-center">
        <span
          className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-sm font-bold transition ${
            listo ? 'bg-isp-teal text-white' : 'bg-isp-navy/5 text-isp-navy border border-isp-navy/15'
          }`}
        >
          {listo ? <Check size={16} strokeWidth={3} /> : numero}
        </span>
        {!ultimo && <span className="w-px flex-1 bg-slate-200 mt-2" />}
      </div>
      <div className="flex-1 min-w-0 pb-7">
        <h3 className="text-base font-bold text-isp-navy leading-8">{titulo}</h3>
        {ayuda && <p className="text-sm text-slate-500 -mt-1 mb-3">{ayuda}</p>}
        {children}
      </div>
    </section>
  );
}

export default function FormatoForm() {
  const { usuario } = useAuth();
  const [nombre, setNombre] = useState(usuario?.nombre || '');
  const [area, setArea] = useState(usuario?.area || '');
  const [explicacion, setExplicacion] = useState('');
  const [prioridad, setPrioridad] = useState('media');
  const [imagenes, setImagenes] = useState([]);
  const [enviando, setEnviando] = useState(false);
  const [enviada, setEnviada] = useState(false);
  const [error, setError] = useState('');

  const datosListos = !!nombre.trim() && !!area.trim();
  const textoListo = !!explicacion.trim();
  const fotosListas = imagenes.length > 0;
  const puedeEnviar = datosListos && textoListo && fotosListas;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!datosListos || !textoListo) {
      setError('Completa tu nombre, tu área y la explicación de la necesidad.');
      return;
    }
    if (!fotosListas) {
      setError('Adjunta al menos una foto como evidencia de la necesidad.');
      return;
    }
    setEnviando(true);
    try {
      const form = new FormData();
      form.append('nombre_solicitante', nombre.trim());
      form.append('area', area.trim());
      form.append('explicacion', explicacion.trim());
      form.append('prioridad', prioridad);
      imagenes.forEach((file) => form.append('imagenes', file));

      await api.post('/api/solicitudes', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setEnviada(true);
    } catch (err) {
      setError(err.response?.data?.detail || 'No se pudo enviar la solicitud.');
    } finally {
      setEnviando(false);
    }
  };

  const otraSolicitud = () => {
    setExplicacion('');
    setPrioridad('media');
    setImagenes([]);
    setEnviada(false);
  };

  if (enviada) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 px-6 py-12 text-center">
        <div className="mx-auto w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mb-4">
          <CheckCircle2 size={34} className="text-emerald-500" />
        </div>
        <h2 className="text-xl font-bold text-isp-navy">¡Solicitud enviada!</h2>
        <p className="text-sm text-slate-500 mt-2 max-w-sm mx-auto">
          El equipo de Infraestructura ya recibió el aviso. Cuando la revisen te llegará un correo y podrás ver su avance en
          tus solicitudes.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 mt-6">
          <Link
            to="/"
            className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-isp-navyDark text-white text-sm font-semibold hover:brightness-110 transition"
          >
            <ListChecks size={16} /> Ver mis solicitudes
          </Link>
          <button
            type="button"
            onClick={otraSolicitud}
            className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition"
          >
            <PlusCircle size={16} /> Enviar otra
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="px-4 sm:px-7 pt-6 sm:pt-7">
        <Paso numero={1} titulo="Tus datos" listo={datosListos}>
          <div className="grid sm:grid-cols-2 gap-3">
            <label className="relative block">
              <span className="sr-only">Nombre</span>
              <UserRound size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input className={inputCls} placeholder="Tu nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} />
            </label>
            <label className="relative block">
              <span className="sr-only">Área</span>
              <Building2 size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input className={inputCls} placeholder="Tu área" value={area} onChange={(e) => setArea(e.target.value)} />
            </label>
          </div>
        </Paso>

        <Paso
          numero={2}
          titulo="¿Qué se necesita?"
          ayuda="Di dónde está, qué pasa y desde cuándo."
          listo={textoListo}
        >
          <textarea
            rows={5}
            maxLength={MAX_TEXTO}
            placeholder="Ej. En la oficina de Calidad hay una filtración en el techo sobre el escritorio de la entrada. Gotea cuando llueve desde hace una semana."
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-700 leading-relaxed focus:outline-none focus:bg-white focus:ring-2 focus:ring-isp-teal/30 focus:border-isp-teal transition resize-y"
            value={explicacion}
            onChange={(e) => setExplicacion(e.target.value)}
          />
          <p className="text-right text-[11px] text-slate-400 mt-1">{explicacion.length}/{MAX_TEXTO}</p>
        </Paso>

        <Paso numero={3} titulo="¿Qué tan urgente es?" listo>
          <div className="grid sm:grid-cols-3 gap-2.5" role="radiogroup" aria-label="Prioridad">
            {OPCIONES_PRIORIDAD.map((p) => {
              const Icon = p.icon;
              const activo = prioridad === p.value;
              return (
                <button
                  key={p.value}
                  type="button"
                  role="radio"
                  aria-checked={activo}
                  onClick={() => setPrioridad(p.value)}
                  className={`text-left rounded-xl border px-3.5 py-3 transition ${
                    activo ? PRIORIDAD_ACTIVA[p.value].caja : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <span className={`flex items-center gap-2 text-sm font-bold ${activo ? PRIORIDAD_ACTIVA[p.value].texto : 'text-slate-600'}`}>
                    <span className={`w-7 h-7 rounded-lg flex items-center justify-center ${activo ? 'bg-white/80' : 'bg-slate-100'}`}>
                      <Icon size={15} />
                    </span>
                    {p.label}
                  </span>
                  <span className="block text-xs text-slate-500 mt-1.5 leading-snug">{AYUDA_PRIORIDAD[p.value]}</span>
                </button>
              );
            })}
          </div>
        </Paso>

        <Paso
          numero={4}
          titulo="Fotos de evidencia"
          ayuda={`Al menos una, máximo ${MAX_FOTOS}. Una de cerca y otra de lejos ayudan mucho.`}
          listo={fotosListas}
          ultimo
        >
          <SelectorFotos fotos={imagenes} onChange={setImagenes} max={MAX_FOTOS} obligatoria variante="grande" />
        </Paso>
      </div>

      <div className="border-t border-slate-100 bg-slate-50/70 px-4 sm:px-7 py-4 flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex-1 min-w-0">
          {error ? (
            <p className="text-sm text-red-600">{error}</p>
          ) : puedeEnviar ? (
            <p className="text-sm text-emerald-600 font-medium">Todo listo para enviar.</p>
          ) : (
            <p className="text-sm text-slate-500">
              Falta:{' '}
              {[!datosListos && 'tus datos', !textoListo && 'la explicación', !fotosListas && 'al menos una foto']
                .filter(Boolean)
                .join(', ')}
              .
            </p>
          )}
        </div>
        <button
          type="submit"
          disabled={enviando || !puedeEnviar}
          className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-isp-navyDark text-white font-semibold text-sm hover:brightness-110 transition shadow-md disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
        >
          <Send size={16} /> {enviando ? 'Enviando…' : 'Enviar solicitud'}
        </button>
      </div>
    </form>
  );
}
