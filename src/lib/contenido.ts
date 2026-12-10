import { createPublicClient } from './supabase/public'
import type { CategoriaSocio, Noticia } from './types'
import { ENCARGADOS_BASE, type Encargado, type FotoPoli } from './polideportivo'
import { HORARIOS_BASE, type Horario } from './horarios'

// Lecturas públicas (RLS: solo publicadas / activas). Si Supabase falla, la página igual renderiza.

// Sin categoría: todas (panel principal). Con categoría: la sección de una disciplina o de socios.
export async function getNoticias(limite = 50, categoria?: string): Promise<Noticia[]> {
  try {
    let q = createPublicClient().from('noticias').select('*')
    if (categoria) q = q.eq('categoria', categoria)
    const { data, error } = await q
      .order('destacada', { ascending: false })
      .order('fecha_publicacion', { ascending: false })
      .limit(limite)
    if (error) throw error
    return (data ?? []) as Noticia[]
  } catch (err) {
    console.error('[noticias] lectura falló:', err)
    return []
  }
}

export async function getNoticia(slug: string): Promise<Noticia | null> {
  try {
    const { data, error } = await createPublicClient()
      .from('noticias').select('*').eq('slug', slug).maybeSingle()
    if (error) throw error
    return data as Noticia | null
  } catch (err) {
    console.error('[noticias] detalle falló:', err)
    return null
  }
}

// Mismos valores que el seed de 0006: se muestran si la tabla aún no existe o falla la lectura.
const CATEGORIAS_BASE: CategoriaSocio[] = [
  { id: 'activo', nombre: 'Socio Activo', descripcion: 'A partir de los 18 años. Suma antigüedad social.', precio_mensual: 20000, beneficios: ['Acceso a la cancha', 'Prioridad en entradas', 'Descuento en tienda oficial', 'Descuento en comercios adheridos', 'Voto en asambleas'], orden: 1, activa: true, created_at: '' },
  { id: 'menor', nombre: 'Socio Menor', descripcion: 'De 0 a 17 años inclusive.', precio_mensual: 15000, beneficios: ['Acceso a la cancha', 'Prioridad en entradas', 'Descuento en tienda oficial', 'Descuento en comercios adheridos', 'Actividades formativas'], orden: 2, activa: true, created_at: '' },
  { id: 'vitalicio', nombre: 'Socio Vitalicio', descripcion: 'Para socios que cumplieron la antigüedad requerida por estatuto.', precio_mensual: 0, beneficios: ['Acceso vitalicio al club y estadio', 'Prioridad en entradas', 'Descuento en tienda oficial', 'Descuento en comercios adheridos', 'Plenos derechos sociales'], orden: 3, activa: true, created_at: '' },
]

export async function getCategoriasSocios(): Promise<CategoriaSocio[]> {
  try {
    const { data, error } = await createPublicClient()
      .from('categorias_socios').select('*').order('orden', { ascending: true })
    if (error) throw error
    return (data as CategoriaSocio[]).length ? (data as CategoriaSocio[]) : CATEGORIAS_BASE
  } catch (err) {
    console.error('[socios] categorías fallaron, uso valores base:', err)
    return CATEGORIAS_BASE
  }
}

export const fmtPesos = (n: number) => `$${Number(n).toLocaleString('es-AR')}`

export const fmtFecha = (iso: string) =>
  new Date(iso).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Argentina/Salta' })

export async function getEncargados(): Promise<Encargado[]> {
  try {
    const { data, error } = await createPublicClient().from('encargados').select('*').order('orden')
    if (error) throw error
    return (data as Encargado[]).length ? (data as Encargado[]) : ENCARGADOS_BASE
  } catch (err) {
    console.error('[encargados] lectura falló, uso valores base:', err)
    return ENCARGADOS_BASE
  }
}

// Fotos del carrusel del polideportivo. null si la tabla no responde: la página usa las fotos de siempre.
export async function getFotosPoli(): Promise<FotoPoli[] | null> {
  try {
    const { data, error } = await createPublicClient().from('fotos_polideportivo').select('*').order('orden')
    if (error) throw error
    return data as FotoPoli[]
  } catch (err) {
    console.error('[fotos polideportivo] lectura falló, uso las fotos base:', err)
    return null
  }
}

// Horarios de secretaría (portada y pie de página). Si la tabla falla, los de siempre.
export async function getHorarios(): Promise<Horario[]> {
  try {
    const { data, error } = await createPublicClient().from('horarios_secretaria').select('*').order('orden')
    if (error) throw error
    return (data as Horario[]).length ? (data as Horario[]) : HORARIOS_BASE
  } catch (err) {
    console.error('[horarios] lectura falló, uso valores base:', err)
    return HORARIOS_BASE
  }
}
