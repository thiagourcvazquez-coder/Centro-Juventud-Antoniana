// Disciplinas del desplegable "Polideportivo" del Header y de /polideportivo/[disciplina].
export const DISCIPLINAS_POLI = [
  { slug: 'hockey', label: 'Hockey', img: '/images/hockey1.jpg', bajada: 'Noticias, entrenamientos y competencia del hockey antoniano.' },
  { slug: 'voley', label: 'Voley', img: '/images/voley1.jpg', bajada: 'Noticias, entrenamientos y competencia del voley antoniano.' },
] as const

// Fotos del carrusel de cada disciplina en /polideportivo. Se suben y encuadran desde el panel (tabla fotos_polideportivo).
// pos_x / pos_y: punto de la foto que queda a la vista (0 a 100). zoom: 1 = sin acercar.
export type FotoPoli = { id: string; disciplina: string; url: string; pos_x: number; pos_y: number; zoom: number; orden: number }

// Medida de cada foto en la web (ancho, alto en px), en computadora y en celular. La proporción es fija
// en globals.css (fútbol 5:4, el resto 4:5), así la vista previa del panel coincide en cualquier pantalla.
export const CARRUSELES_POLI = [
  { clave: 'futbol', titulo: 'Futbol Masculino y Femenino', compu: [510, 408], celu: [330, 264] },
  { clave: 'escuela', titulo: 'Escuela de Futbol', compu: [510, 638], celu: [330, 413] },
  { clave: 'voley', titulo: 'Voley', compu: [510, 638], celu: [330, 413] },
  { clave: 'hockey', titulo: 'Hockey', compu: [510, 638], celu: [330, 413] },
  { clave: 'futsal', titulo: 'Futsal', compu: [510, 638], celu: [330, 413] },
] as const

export const estiloFoto = (f: Pick<FotoPoli, 'pos_x' | 'pos_y' | 'zoom'>) => ({
  objectPosition: `${f.pos_x}% ${f.pos_y}%`,
  transformOrigin: `${f.pos_x}% ${f.pos_y}%`,
  transform: f.zoom > 1 ? `scale(${f.zoom})` : undefined,
})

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
