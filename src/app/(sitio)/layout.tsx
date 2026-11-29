import Header from '@/components/Header'
import Footer from '@/components/Footer'
import ScrollFx from '@/components/fx/ScrollFx'
import WhatsAppButton from '@/components/WhatsAppButton'

export default function SitioLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <ScrollFx />
      <Header />
      {children}
      <Footer />
      <WhatsAppButton />
    </>
  )
}
