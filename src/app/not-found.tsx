import Header from '@/components/Header'
import Footer from '@/components/Footer'
import WhatsAppButton from '@/components/WhatsAppButton'
import NoEncontrada from '@/components/NoEncontrada'

export const metadata = { title: 'Página no encontrada | Centro Juventud Antoniana' }

// URL que no coincide con ninguna ruta: se renderiza solo con el layout raíz, así que suma header y footer.
export default function NoEncontradaGlobal() {
  return (
    <>
      <Header />
      <NoEncontrada />
      <Footer />
      <WhatsAppButton />
    </>
  )
}
