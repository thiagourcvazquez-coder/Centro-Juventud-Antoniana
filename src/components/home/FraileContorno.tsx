// El antoniano: fraile franciscano rezando de perfil, dibujado solo con contorno para el separador
// del marquee "S/mplemente Ún/co". Mismo trazo que las letras huecas (color y grosor salen del CSS).

export default function FraileContorno() {
  return (
    <svg className="ed-fraile" viewBox="17 2 60 95" aria-hidden>
      {/* capucha, espalda y hábito */}
      <path d="M57 9C54 4 45 3 40 7C36 10 35 15 36 20C35 24 33 27 30 32C28 38 28 44 27 50C25 66 23 82 21 95H69C68 84 66 72 64 60C63 54 63 50 64 46" />
      {/* borde de la capucha y rostro de perfil */}
      <path d="M57 9C53 12 51 17 52 22C52 25 53 27 55 28" />
      <path d="M57 9C58 11 59 12 59 13L60 15L63 18.5L60.2 19.4C60.6 20.2 60.6 20.8 60.2 21.4C60.6 22.2 60.4 23.4 59.6 24.2C58.4 25.4 56.6 25.6 55 25.2" />
      {/* esclavina */}
      <path d="M55 28C57 31 58 34 58 37C50 43 39 46 29 43" />
      {/* manga y manos juntas */}
      <path d="M44 42C50 40 56 38 62 36L67 44C60 50 50 54 42 54C40 50 41 45 44 42Z" />
      <path d="M62.5 36.5C64.5 31 67 26 70 21C71.5 22 71.8 24 71 26.5C70 30 68.5 34 66.5 39" />
      <path d="M66 31.5C65 33 64.6 34.5 64.6 36" />
      {/* cordón franciscano con sus tres nudos */}
      <path d="M27 60C32 61.5 37 61.8 42 60.8" />
      <path d="M40 61C39.5 68 41.5 74 40.5 80C40 85 41.5 88 41 92" />
      <circle cx="40.2" cy="70" r="1.6" />
      <circle cx="40.8" cy="79" r="1.6" />
      <circle cx="41" cy="87.5" r="1.6" />
      {/* pliegue y sandalia */}
      <path d="M53 62C54 72 55 84 55 95" />
      <path d="M64 95C66 92.6 70 92.4 74 95" />
    </svg>
  )
}
