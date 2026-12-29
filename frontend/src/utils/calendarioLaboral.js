import { useEffect, useSyncExternalStore } from 'react';
import { api } from '../api/client.js';
import { crearCalendario } from './diasHabiles.js';

// Calendario laboral compartido por toda la app. Arranca con fines de semana y festivos de ley
// (calculados aquí mismo) y suma los días de la empresa cuando llegan del servidor.
let actual = crearCalendario();
let cargado = false;
const oyentes = new Set();

export function calendarioActual() {
  return actual;
}

export async function recargarCalendarioLaboral() {
  const { data } = await api.get('/api/dias-inhabiles');
  actual = crearCalendario(data.dias.filter((d) => d.origen === 'empresa'));
  cargado = true;
  oyentes.forEach((avisar) => avisar());
}

function suscribir(avisar) {
  oyentes.add(avisar);
  return () => oyentes.delete(avisar);
}

export function useCalendarioLaboral(activo = true) {
  const calendario = useSyncExternalStore(suscribir, calendarioActual);
  useEffect(() => {
    if (activo && !cargado) recargarCalendarioLaboral().catch(() => {});
  }, [activo]);
  return calendario;
}
