// Ramas del fútbol del club: alimentan el desplegable del Header y /futbol/[rama].
export const RAMAS_FUTBOL = [
  { slug: 'profesional', label: 'Fútbol Profesional', img: '/images/ascenso.jpg', bajada: 'Torneo Federal A: fixture, resultados y tabla de posiciones.' },
  { slug: 'primera-local', label: 'Primera Local', img: '/images/futbol2.jpg', bajada: 'El equipo del club en la Liga Salteña de Fútbol.' },
  { slug: 'femenino', label: 'Fútbol Femenino', img: '/images/femenino.webp', bajada: 'Noticias, plantel y competencia del fútbol femenino antoniano.' },
  { slug: 'inferiores', label: 'Inferiores', img: '/images/inferiores.jpg', bajada: 'Las divisiones juveniles: el futuro del Santo.' },
  { slug: 'escuelita', label: 'Escuelita', img: '/images/inferiores2.jpg', bajada: 'Formación infantil de fútbol. Consultá días y horarios de entrenamiento en secretaría.' },
  { slug: 'futsal', label: 'Futsal', img: '/images/futsal.jpg', bajada: 'La disciplina de salón del club y sus torneos.' },
] as const
