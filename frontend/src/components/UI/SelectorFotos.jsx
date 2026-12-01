import { useEffect, useRef, useState } from 'react';
import { Image as ImageIcon, ImagePlus, Plus, X } from 'lucide-react';

const MAX_MB = 5;
const TIPOS_IMAGEN = ['image/png', 'image/jpeg', 'image/webp'];

// variante "grande": zona amplia para soltar fotos, sin etiqueta propia (la pone el formulario).
export default function SelectorFotos({ fotos, onChange, max = 5, obligatoria = false, variante = 'compacta' }) {
  const inputRef = useRef(null);
  const [aviso, setAviso] = useState('');
  const [previas, setPrevias] = useState([]);
  const [arrastrando, setArrastrando] = useState(false);

  useEffect(() => {
    const urls = fotos.map((f) => URL.createObjectURL(f));
    setPrevias(urls);
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, [fotos]);

  useEffect(() => {
    if (fotos.length === 0) setAviso('');
  }, [fotos.length]);

  const agregar = (lista) => {
    const nuevas = Array.from(lista || []);
    if (nuevas.length === 0) return;
    const validas = nuevas.filter((f) => TIPOS_IMAGEN.includes(f.type) && f.size <= MAX_MB * 1024 * 1024);
    const avisos = [];
    if (validas.length < nuevas.length) avisos.push(`Solo se aceptan imágenes JPG, PNG o WEBP de máximo ${MAX_MB} MB.`);
    const combinadas = [...fotos, ...validas];
    if (combinadas.length > max) avisos.push(`Máximo ${max} fotos.`);
    onChange(combinadas.slice(0, max));
    setAviso(avisos.join(' '));
  };

  const quitar = (idx) => {
    onChange(fotos.filter((_, i) => i !== idx));
    setAviso('');
  };

  const abrir = () => inputRef.current?.click();

  const eventosSoltar = {
    onDragOver: (e) => {
      e.preventDefault();
      setArrastrando(true);
    },
    onDragLeave: (e) => {
      if (!e.currentTarget.contains(e.relatedTarget)) setArrastrando(false);
    },
    onDrop: (e) => {
      e.preventDefault();
      setArrastrando(false);
      agregar(e.dataTransfer.files);
    },
  };

  const miniaturas = previas.map((src, idx) => (
    <div key={src} className={`relative ${variante === 'grande' ? 'w-24 h-24 sm:w-28 sm:h-28' : 'w-20 h-20'}`}>
      <img src={src} alt="" className="w-full h-full object-cover rounded-xl border border-slate-200 shadow-sm" />
      <button
        type="button"
        onClick={() => quitar(idx)}
        title="Quitar foto"
        aria-label="Quitar foto"
        className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-white border border-slate-300 text-slate-500 hover:text-red-600 hover:border-red-300 flex items-center justify-center shadow"
      >
        <X size={13} />
      </button>
    </div>
  ));

  const input = (
    <input
      ref={inputRef}
      type="file"
      accept="image/png,image/jpeg,image/webp"
      multiple
      className="hidden"
      onChange={(e) => {
        agregar(e.target.files);
        e.target.value = '';
      }}
    />
  );

  const avisoHtml = aviso && <p className="text-xs text-amber-600 mt-2">{aviso}</p>;

  if (variante === 'grande') {
    return (
      <div {...eventosSoltar}>
        {fotos.length === 0 ? (
          <button
            type="button"
            onClick={abrir}
            className={`w-full flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-8 text-center transition ${
              arrastrando
                ? 'border-isp-teal bg-isp-teal/10'
                : 'border-isp-teal/40 bg-isp-teal/[0.03] hover:border-isp-teal hover:bg-isp-teal/5'
            }`}
          >
            <span className="w-12 h-12 rounded-full bg-isp-teal/10 text-isp-teal flex items-center justify-center">
              <ImagePlus size={22} />
            </span>
            <span className="text-sm font-semibold text-isp-navy">
              <span className="hidden sm:inline">Arrastra tus fotos aquí o haz clic para elegirlas</span>
              <span className="sm:hidden">Toca para tomar o elegir fotos</span>
            </span>
            <span className="text-xs text-slate-400">JPG, PNG o WEBP · hasta {MAX_MB} MB cada una · máximo {max}</span>
          </button>
        ) : (
          <div
            className={`rounded-2xl border-2 border-dashed p-3 sm:p-4 transition ${
              arrastrando ? 'border-isp-teal bg-isp-teal/10' : 'border-slate-200'
            }`}
          >
            <div className="flex flex-wrap gap-3">
              {miniaturas}
              {fotos.length < max && (
                <button
                  type="button"
                  onClick={abrir}
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl border-2 border-dashed border-slate-300 text-slate-400 hover:border-isp-teal hover:text-isp-teal flex flex-col items-center justify-center gap-1 text-xs font-semibold transition"
                >
                  <Plus size={20} /> Agregar
                </button>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-3">
              {fotos.length} de {max} fotos{fotos.length < max ? ' · puedes agregar más' : ''}
            </p>
          </div>
        )}
        {input}
        {avisoHtml}
      </div>
    );
  }

  return (
    <div {...eventosSoltar}>
      <label className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1">
        <ImageIcon size={14} /> Fotos {obligatoria ? 'de evidencia' : ''}
        {obligatoria && <span className="text-red-500">*</span>}
        <span className="normal-case font-normal text-slate-400">
          ({fotos.length}/{max}) · {obligatoria ? 'obligatoria al menos 1' : 'opcional'}
        </span>
      </label>

      <div className="flex flex-wrap gap-2">
        {miniaturas}
        {fotos.length < max && (
          <button
            type="button"
            onClick={abrir}
            className={`w-20 h-20 rounded-lg border-2 border-dashed flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition ${
              arrastrando
                ? 'border-isp-teal bg-isp-teal/10 text-isp-teal'
                : obligatoria && fotos.length === 0
                ? 'border-isp-teal/50 text-isp-teal hover:bg-isp-teal/5'
                : 'border-slate-300 text-slate-400 hover:bg-slate-50'
            }`}
          >
            <Plus size={18} /> Agregar
          </button>
        )}
      </div>
      {input}
      {avisoHtml}
    </div>
  );
}
