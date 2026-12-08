import NoEncontrada from '@/components/NoEncontrada'

export const metadata = { title: 'Página no encontrada | Centro Juventud Antoniana' }

// notFound() dentro del sitio (noticia o disciplina inexistente): el layout del sitio ya pone header y footer.
export default function NoEncontradaSitio() {
  return <NoEncontrada />
}
