export type Cliente = {
  id: string
  nombre: string
  email: string | null
  telefono: string | null
  created_at: string
}

export type Noticia = {
  id: string
  titulo: string
  slug: string
  bajada: string | null
  contenido: string
  imagen_url: string | null
  categoria: string
  destacada: boolean
  publicada: boolean
  fecha_publicacion: string
  created_at: string
  updated_at: string
}

export type CategoriaSocio = {
  id: string
  nombre: string
  descripcion: string | null
  precio_mensual: number
  beneficios: string[]
  orden: number
  activa: boolean
  created_at: string
}

export type Consulta = {
  id: string
  nombre: string
  email: string
  telefono: string | null
  mensaje: string
  asunto: string | null
  email_enviado: boolean
  leida: boolean
  created_at: string
}
