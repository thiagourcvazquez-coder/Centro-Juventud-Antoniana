import BienvenidaScroll from '@/components/BienvenidaScroll'
import EscudoContorno from '@/components/home/EscudoContorno'
import SociosScroll from '@/components/SociosScroll'
import Manifiesto from '@/components/home/Manifiesto'
import Cifras from '@/components/home/Cifras'
import ProximoPartido from '@/components/home/ProximoPartido'
import Disciplinas from '@/components/home/Disciplinas'
import Explora from '@/components/home/Explora'
import ActualidadAntoniana from '@/components/home/ActualidadAntoniana'
import SponsorsOficiales from '@/components/home/SponsorsOficiales'
import VideoVisible from '@/components/VideoVisible'
import HaceteSocio from '@/components/home/HaceteSocio'
import { Fragment } from 'react'
import { getCategoriasSocios, getHorarios, getNoticias } from '@/lib/contenido'
import { horaLarga, turnos } from '@/lib/horarios'
import { getJuventudMatches } from '@/lib/stats'

// Partidos y noticias se leen en cada request (resultados en vivo).
export const dynamic = 'force-dynamic'

const EMPRENDIMIENTOS = [
  'Puna Rentals', 'Nardini SRL', 'Abril Frutos Secos',
  'Del Vino Hotel Boutique', "Las Mascio's Boutique", 'Zeus Peluquería',
  'Emele Sublimación', 'MZ Construcciones', 'El Mister Plays',
  'Barbería Castillo', 'Tienda La Fortuna', 'SIGSAS', 'Taller Automotores',
  'SE Beautique', 'Ferretería Gay', 'Sandwichería Chanchín', 'SALTALAC',
  'M&M Celulares', 'Cristian Celulares', 'SNS Suplementos',
  'Guzmán Repuestos', 'Mapache Bar', 'Barú Tienda Saludable',
  'Súper Casino', 'Ricardo Martin Mecánica',
]

export default async function Home() {
  const [noticias, categorias, { next, last }, horarios] = await Promise.all([
    getNoticias(6),
    getCategoriasSocios(),
    getJuventudMatches(),
    getHorarios(),
  ])

  return (
    <>
      <BienvenidaScroll />

      <div className="ed-marquee" aria-hidden>
        <div className="ed-marquee-track">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i}>S/mplemente <em>Ún/co</em> <EscudoContorno id={`escudo-marquee-${i}`} /></span>
          ))}
        </div>
      </div>

      <Manifiesto />
      <ActualidadAntoniana noticias={noticias} />
      <HaceteSocio categorias={categorias} />
      <Cifras />
      <ProximoPartido next={next} last={last} />
      <Disciplinas />
      <Explora />

      <section id="socios">
        <SociosScroll />

        <div className="section">
          <div className="socios-box">
            <h3>Comercios adheridos con beneficios</h3>
            <div className="logos-wrapper">
              <div className="logos-track">
                {[...EMPRENDIMIENTOS, ...EMPRENDIMIENTOS].map((nombre, i) => (
                  <div className="logo-slide" key={`${nombre}-${i}`}>
                    <img
                      src={`/images/emprendimiento${(i % EMPRENDIMIENTOS.length) + 1}.webp`}
                      alt={nombre}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="ed-visita">
        <div className="ed-visita-col" data-rv>
          <p className="ed-eyebrow">Visitanos</p>
          <h2 className="ed-titulo">
            Horarios de <span className="ed-serif ed-celeste">secretaría</span>
          </h2>
          <ul className="ed-horarios">
            {horarios.map(h => {
              const t = turnos(h)
              return (
                <li key={h.id}>
                  <span>{h.dias}</span>
                  {t.length ? (
                    <b>
                      {t.map(([desde, hasta], i) => (
                        <Fragment key={i}>
                          {i > 0 && ' · '}
                          <span className="ed-nowrap">{horaLarga(desde)} — {horaLarga(hasta)}</span>
                        </Fragment>
                      ))}
                    </b>
                  ) : (
                    <b className="ed-muted">Cerrado</b>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
        <div className="ed-visita-videos" data-rv>
          <VideoVisible src="/videos/video-1.mp4" />
          <VideoVisible src="/videos/video-2.mp4" />
        </div>
      </section>

      <SponsorsOficiales />
    </>
  )
}
