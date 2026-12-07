// Escudo del club dibujado solo con contorno, para el separador del marquee "S/mplemente Ún/co".
// Mismo trazo que las letras huecas del marquee (color y grosor salen del CSS).

const EXTERIOR =
  'M20 3H80C80.5 13 86 20 95 23L88 30V79Q88 88 79 88H57L50 96L43 88H21Q12 88 12 79V30L5 23C14 20 19.5 13 20 3Z'
const INTERIOR =
  'M24 7H76C76.5 15 80 21 87 24.5L84 28V77Q84 84 77 84H56L50 90L44 84H23Q16 84 16 77V28L13 24.5C20 21 23.5 15 24 7Z'

export default function EscudoContorno({ id }: { id: string }) {
  return (
    <svg className="ed-escudo" viewBox="0 0 100 100" aria-hidden>
      <defs>
        <clipPath id={id}>
          <path d={INTERIOR} />
        </clipPath>
      </defs>
      <path d={EXTERIOR} />
      <path d={INTERIOR} />
      <g clipPath={`url(#${id})`}>
        <line x1="10" y1="57" x2="90" y2="14" />
        <line x1="10" y1="91" x2="90" y2="40" />
      </g>
      <text x="28" y="74" fontSize="26">C</text>
      <text x="49" y="62" fontSize="31">J</text>
      <text x="70" y="51" fontSize="36">A</text>
    </svg>
  )
}
