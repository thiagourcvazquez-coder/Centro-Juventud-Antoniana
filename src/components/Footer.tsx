import Link from 'next/link'
import { GLOBALFAN_TIENDA } from '@/lib/globalfan'

const REDES = [
  { n: 'Instagram', h: 'https://www.instagram.com/cjaoficial/?hl=es' },
  { n: 'Facebook', h: 'https://www.facebook.com/CJAOficial?locale=es_LA' },
  { n: 'X', h: 'https://x.com/CJAOficial' },
  { n: 'TikTok', h: 'https://www.tiktok.com/@cja.oficial' },
]

export default function Footer() {
  return (
    <footer className="footer ed-footer">
      <div className="ed-footer-top">
        <div>
          <p className="ed-eyebrow">Seguinos</p>
          <ul className="ed-footer-lista">
            {REDES.map(r => (
              <li key={r.n}>
                <a href={r.h} target="_blank" rel="noreferrer">{r.n}</a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="ed-eyebrow">Navegá</p>
          <ul className="ed-footer-lista">
            <li><Link href="/noticias">Noticias</Link></li>
            <li><Link href="/socios">Socios</Link></li>
            <li><Link href="/historia">Historia</Link></li>
            <li><Link href="/partidos">Partidos</Link></li>
            <li><a href={GLOBALFAN_TIENDA} target="_blank" rel="noopener noreferrer">Tienda del Santo</a></li>
            <li><Link href="/polideportivo">Polideportivo</Link></li>
          </ul>
        </div>
        <div>
          <p className="ed-eyebrow">Secretaría</p>
          <ul className="ed-footer-lista ed-footer-chica">
            <li>Mié a Vie · <span className="ed-nowrap">9 a 13</span> y <span className="ed-nowrap">17 a 21 hs</span></li>
            <li>Sáb · <span className="ed-nowrap">9 a 13</span> y <span className="ed-nowrap">16 a 20 hs</span></li>
            <li>Dom · <span className="ed-nowrap">10 a 13 hs</span></li>
          </ul>
        </div>
      </div>

      <div className="ed-wordmark" aria-hidden>
        <span>Juventud</span>
        <span className="ed-serif">Antoniana</span>
      </div>

      <div className="ed-footer-bottom">
        <span>© 2026 Centro Juventud Antoniana</span>
        <span>Desde 1916 representando a estos colores</span>
      </div>
    </footer>
  )
}
