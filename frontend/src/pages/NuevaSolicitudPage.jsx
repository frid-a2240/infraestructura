import { FilePlus2, ClipboardCheck, CalendarDays, Mail, Lightbulb } from 'lucide-react';
import Layout from '../components/Layout/Layout.jsx';
import FormatoForm from '../components/Formato/FormatoForm.jsx';

const DESPUES = [
  { icon: ClipboardCheck, titulo: 'La revisan', texto: 'El equipo de Infraestructura recibe tu solicitud al momento.' },
  { icon: CalendarDays, titulo: 'Le ponen fechas', texto: 'Si la aprueban, le asignan inicio y terminación.' },
  { icon: Mail, titulo: 'Te avisan', texto: 'Te llega un correo y ves su avance en tus solicitudes.' },
];

export default function NuevaSolicitudPage() {
  return (
    <Layout>
      <div
        className="relative overflow-hidden rounded-2xl px-5 sm:px-7 py-6 mb-6 text-white"
        style={{ background: 'linear-gradient(135deg, #24334A 0%, #1B2638 100%)' }}
      >
        <span className="absolute -right-10 -top-12 w-44 h-44 rounded-full bg-isp-teal/20" />
        <span className="absolute right-16 -bottom-16 w-36 h-36 rounded-full bg-isp-teal/10" />
        <div className="relative flex items-center gap-4">
          <span className="w-12 h-12 shrink-0 rounded-xl bg-isp-teal/20 border border-isp-teal/30 flex items-center justify-center">
            <FilePlus2 size={24} className="text-isp-tealLight" />
          </span>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold">Nueva solicitud</h1>
            <p className="text-sm text-white/70 mt-0.5">Cuéntanos qué necesita tu área y el equipo de Infraestructura la atenderá.</p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_280px] gap-6 items-start">
        <FormatoForm />

        <aside className="hidden lg:block space-y-4 lg:sticky lg:top-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <h2 className="text-sm font-bold text-isp-navy mb-4">¿Qué pasa después?</h2>
            <ol className="space-y-4">
              {DESPUES.map(({ icon: Icon, titulo, texto }) => (
                <li key={titulo} className="flex gap-3">
                  <span className="w-8 h-8 shrink-0 rounded-lg bg-isp-teal/10 text-isp-teal flex items-center justify-center">
                    <Icon size={16} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-700">{titulo}</p>
                    <p className="text-xs text-slate-500 leading-snug">{texto}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
            <h2 className="flex items-center gap-2 text-sm font-bold text-amber-800 mb-2">
              <Lightbulb size={16} /> Para que la atiendan más rápido
            </h2>
            <ul className="text-xs text-amber-900/80 space-y-1.5 list-disc pl-4">
              <li>Di el lugar exacto: edificio, oficina o zona.</li>
              <li>Explica qué pasa y desde cuándo.</li>
              <li>Toma una foto de cerca y otra de lejos.</li>
            </ul>
          </div>
        </aside>
      </div>
    </Layout>
  );
}
