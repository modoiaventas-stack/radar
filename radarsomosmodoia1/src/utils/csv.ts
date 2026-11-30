import type { EstadoResena, ResenaView } from '../types/database';

const ESTADO_LABELS: Record<EstadoResena, string> = {
  pendiente: 'Pendiente',
  en_gestion: 'En gestión',
  resuelto: 'Resuelto',
  no_aplica: 'No aplica',
};

function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadResenasCsv(resenas: ResenaView[], empresaNombre: string): void {
  const headers = [
    'Fecha',
    'Sede',
    'Calificación',
    'Categoría',
    'Comentario',
    'Cliente',
    'Teléfono',
    'Fue a Google',
    'Estado',
    'Notas internas',
    'Gestionado por',
    'Fecha resolución',
  ];

  const rows = resenas.map((r) => [
    new Date(r.created_at).toLocaleString('es-CO'),
    r.sede_nombre,
    r.calificacion,
    r.categoria_ia || 'Sin categoría',
    r.comentario || '',
    r.nombre_cliente || '',
    r.telefono_cliente || '',
    r.fue_a_google ? 'Sí' : 'No',
    ESTADO_LABELS[r.estado] ?? r.estado,
    r.notas_internas || '',
    r.gestor_nombre || '',
    r.fecha_resolucion ? new Date(r.fecha_resolucion).toLocaleString('es-CO') : '',
  ]);

  const csvContent =
    '\uFEFF' +
    [headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const slug = empresaNombre
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const dateTag = new Date().toISOString().slice(0, 10);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `radar-resenas-${slug || 'reporte'}-${dateTag}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function buildWhatsAppLink(resena: ResenaView): string | null {
  const raw = (resena.telefono_cliente || '').replace(/[^\d]/g, '');
  if (!raw) return null;

  const clientName = resena.nombre_cliente ? ` ${resena.nombre_cliente}` : '';
  const message = `Hola${clientName}, te escribimos de ${resena.sede_nombre}. Vimos tu comentario reciente en nuestra encuesta de satisfacción y queremos atenderlo personalmente para brindarte una solución. ¿Podemos conversar un momento?`;

  return `https://wa.me/${raw}?text=${encodeURIComponent(message)}`;
}
