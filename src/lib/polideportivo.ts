// Disciplinas del desplegable "Polideportivo" del Header y de /polideportivo/[disciplina].
export const DISCIPLINAS_POLI = [
  { slug: 'hockey', label: 'Hockey', img: '/images/hockey1.jpg', bajada: 'Noticias, entrenamientos y competencia del hockey antoniano.' },
  { slug: 'voley', label: 'Voley', img: '/images/voley1.jpg', bajada: 'Noticias, entrenamientos y competencia del voley antoniano.' },
] as const

// Encargado de cada disciplina: el botón "Contactar al encargado" abre su WhatsApp.
// Se editan desde el panel (tabla encargados); estos valores se usan si la tabla no responde.
export type Encargado = { clave: string; disciplina: string; nombre: string; telefono: string; orden: number }

export const ENCARGADOS_BASE: Encargado[] = [
  { clave: 'futbol', disciplina: 'Fútbol Femenino', nombre: 'Lucía', telefono: '5493876014325', orden: 1 },
  { clave: 'escuela', disciplina: 'Inferiores', nombre: 'Mauro Arroyo', telefono: '5493874668119', orden: 2 },
  { clave: 'voley', disciplina: 'Voley', nombre: 'Valeria', telefono: '5493875003864', orden: 3 },
  { clave: 'hockey', disciplina: 'Hockey', nombre: 'Laura', telefono: '5493875779509', orden: 4 },
  { clave: 'futsal', disciplina: 'Futsal', nombre: 'Analía Castellanos', telefono: '5493875139655', orden: 5 },
]

export const linkWhatsApp = (e: Encargado, asunto: string) =>
  `https://wa.me/${e.telefono.replace(/\D/g, '')}?text=${encodeURIComponent(`Hola ${e.nombre.split(' ')[0]}, te escribo desde la web del Centro Juventud Antoniana por ${asunto}.`)}`
