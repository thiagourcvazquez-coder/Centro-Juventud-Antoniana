// Horarios de secretaría (portada y pie de página). Los edita el admin desde el panel.
export type Horario = {
  id: string
  dias: string
  desde_1: string | null
  hasta_1: string | null
  desde_2: string | null
  hasta_2: string | null
  orden: number
}

// Mismos valores que el seed de 0011: se muestran si la tabla no responde.
export const HORARIOS_BASE: Horario[] = [
  { id: 'mie-vie', dias: 'Miércoles a viernes', desde_1: '09:00', hasta_1: '13:00', desde_2: '17:00', hasta_2: '21:00', orden: 1 },
  { id: 'sab', dias: 'Sábados', desde_1: '09:00', hasta_1: '13:00', desde_2: '16:00', hasta_2: '20:00', orden: 2 },
  { id: 'dom', dias: 'Domingos', desde_1: '10:00', hasta_1: '13:00', desde_2: null, hasta_2: null, orden: 3 },
  { id: 'lun-mar', dias: 'Lunes y martes', desde_1: null, hasta_1: null, desde_2: null, hasta_2: null, orden: 4 },
]

// Turnos completos de una fila. Vacío = cerrado.
export function turnos(h: Horario): [string, string][] {
  const t: [string, string][] = []
  if (h.desde_1 && h.hasta_1) t.push([h.desde_1, h.hasta_1])
  if (h.desde_2 && h.hasta_2) t.push([h.desde_2, h.hasta_2])
  return t
}

// "09:00" → "9:00" (portada).
export const horaLarga = (h: string) => h.replace(/^0(?=\d)/, '')

// "09:00" → "9", "09:30" → "9:30" (pie de página).
export const horaCorta = (h: string) => horaLarga(h).replace(/:00$/, '')

const ABREVIADOS: [RegExp, string][] = [
  [/\blunes\b/gi, 'Lun'],
  [/\bmartes\b/gi, 'Mar'],
  [/\bmi[eé]rcoles\b/gi, 'Mié'],
  [/\bjueves\b/gi, 'Jue'],
  [/\bviernes\b/gi, 'Vie'],
  [/\bs[aá]bados?\b/gi, 'Sáb'],
  [/\bdomingos?\b/gi, 'Dom'],
]

// "Miércoles a viernes" → "Mié a Vie" (pie de página, donde el espacio es chico).
export const diasCortos = (dias: string) => ABREVIADOS.reduce((s, [re, a]) => s.replace(re, a), dias)
