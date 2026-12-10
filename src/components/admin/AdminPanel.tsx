'use client'

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { CategoriaSocio, Cliente, Consulta, Noticia } from '@/lib/types'
import { CARRUSELES_POLI, estiloFoto, type Encargado, type FotoPoli } from '@/lib/polideportivo'
import { horaLarga, turnos, type Horario } from '@/lib/horarios'
import { refrescarSitio } from '@/app/admin/acciones'

type Tab = 'noticias' | 'consultas' | 'socios' | 'clientes' | 'encargados' | 'horarios' | 'fotos'

// Rol del usuario (app_metadata.rol, lo asigna solo el servidor). 'prensa' solo gestiona noticias y fotos del polideportivo.
const TABS_PRENSA: Tab[] = ['noticias', 'fotos']
const TABS: [Tab, string][] = [
  ['noticias', 'Noticias'],
  ['consultas', 'Consultas'],
  ['socios', 'Socios'],
  ['clientes', 'Clientes'],
  ['encargados', 'Encargados'],
  ['horarios', 'Horarios'],
  ['fotos', 'Polideportivo'],
]

const sb = createClient()

const ICONOS = {
  noticias: <path d="M4 5h13v14H6a2 2 0 0 1-2-2V5Zm13 4h3v8a2 2 0 0 1-2 2M7 9h7M7 12h7M7 15h4" />,
  socios: <path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v1.5a2.5 2.5 0 0 0 0 5V16a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1.5a2.5 2.5 0 0 0 0-5V8Zm11-2v12" />,
  consultas: <path d="M4 6h16v12H4zM4 7l8 6 8-6" />,
  clientes: <path d="M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM21 19v-1a4 4 0 0 0-3-3.9M15 4.1a3 3 0 0 1 0 5.8" />,
  encargados: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />,
  horarios: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-13v4.5l3 2" />,
  fotos: <path d="M4 6h16v12H4zM4 15l4.5-4.5 4 4 2.5-2.5L20 17M15.5 9.5h.01" />,
  salir: <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10" />,
}

function Icono({ n }: { n: keyof typeof ICONOS }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {ICONOS[n]}
    </svg>
  )
}

function Vacio({ icono, texto }: { icono: keyof typeof ICONOS; texto: string }) {
  return (
    <div className="empty-state">
      <div className="icon"><Icono n={icono} /></div>
      <p>{texto}</p>
    </div>
  )
}

export default function AdminPanel() {
  const router = useRouter()
  const [tab, setTab] = useState<Tab>('noticias')
  const [rol, setRol] = useState<string | null>(null)

  useEffect(() => {
    sb.auth.getUser().then(({ data }) => setRol((data.user?.app_metadata?.rol as string) ?? 'admin'))
  }, [])

  const tabs = rol === 'prensa' ? TABS.filter(([k]) => TABS_PRENSA.includes(k)) : TABS
  const actual = tabs.some(([k]) => k === tab) ? tab : 'noticias'
  const [toast, setToast] = useState('')
  const [toastVisible, setToastVisible] = useState(false)
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const mostrarToast = useCallback((msg: string) => {
    setToast(msg)
    setToastVisible(true)
    if (toastTimer.current) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToastVisible(false), 2800)
  }, [])

  async function logout() {
    await sb.auth.signOut()
    router.push('/admin/login')
    router.refresh()
  }

  return (
    <div id="admin-panel" style={{ display: 'block' }}>
      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <img src="/images/escudo.png" alt="CJA" />
          <span>
            Juventud Antoniana
            <small>{rol === 'prensa' ? 'Prensa' : 'Panel de gestión'}</small>
          </span>
        </div>
        <p className="sidebar-seccion">Gestión</p>
        <nav className="sidebar-nav">
          {tabs.map(([key, label]) => (
            <button
              key={key}
              className={`nav-item${actual === key ? ' active' : ''}`}
              onClick={() => setTab(key)}
            >
              <span className="nav-icon"><Icono n={key} /></span>
              <span className="nav-label">{label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <a className="btn-ver-sitio" href="/" target="_blank" rel="noopener noreferrer">
            Ver sitio
          </a>
          <button className="btn-logout" onClick={logout}>
            <Icono n="salir" /> Cerrar sesión
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <main className="main">
        {rol !== null && (
          <>
            {actual === 'noticias' && <NoticiasTab mostrarToast={mostrarToast} />}
            {actual === 'fotos' && <FotosPoliTab mostrarToast={mostrarToast} />}
            {actual === 'socios' && <SociosTab mostrarToast={mostrarToast} />}
            {actual === 'consultas' && <ConsultasTab mostrarToast={mostrarToast} />}
            {actual === 'clientes' && <ClientesTab mostrarToast={mostrarToast} />}
            {actual === 'encargados' && <EncargadosTab mostrarToast={mostrarToast} />}
            {actual === 'horarios' && <HorariosTab mostrarToast={mostrarToast} />}
          </>
        )}
      </main>

      {/* TOAST */}
      <div id="toast" className={`toast${toastVisible ? ' show' : ''}`}>
        {toast}
      </div>
    </div>
  )
}

/* ==================== CLIENTES ==================== */

function ClientesTab({
  mostrarToast,
}: {
  mostrarToast: (m: string) => void
}) {
  const [clientes, setClientes] = useState<Cliente[] | null>(null)
  const [busqueda, setBusqueda] = useState('')
  const [modalAbierto, setModalAbierto] = useState(false)
  const [editando, setEditando] = useState<Cliente | null>(null)
  const [form, setForm] = useState({ nombre: '', email: '', telefono: '' })

  const cargar = useCallback(async () => {
    const { data, error } = await sb
      .from('clientes')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) {
      mostrarToast('Error cargando clientes')
      return
    }
    setClientes((data ?? []) as Cliente[])
  }, [mostrarToast])

  useEffect(() => {
    cargar()
  }, [cargar])

  const filtrados = (clientes ?? []).filter(
    c =>
      c.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      (c.email ?? '').toLowerCase().includes(busqueda.toLowerCase()),
  )

  function abrirNuevo() {
    setEditando(null)
    setForm({ nombre: '', email: '', telefono: '' })
    setModalAbierto(true)
  }

  function abrirEditar(c: Cliente) {
    setEditando(c)
    setForm({
      nombre: c.nombre ?? '',
      email: c.email ?? '',
      telefono: c.telefono ?? '',
    })
    setModalAbierto(true)
  }

  async function guardar() {
    const nombre = form.nombre.trim()
    if (!nombre) {
      mostrarToast('El nombre es obligatorio')
      return
    }
    const payload = {
      nombre,
      email: form.email.trim(),
      telefono: form.telefono.trim(),
    }
    const { error } = editando
      ? await sb.from('clientes').update(payload).eq('id', editando.id)
      : await sb.from('clientes').insert(payload)

    if (error) {
      mostrarToast(editando ? 'Error al actualizar' : 'Error al crear cliente')
      return
    }
    mostrarToast(editando ? 'Cliente actualizado' : 'Cliente creado')
    setModalAbierto(false)
    cargar()
  }

  async function eliminar(id: string) {
    if (!confirm('¿Eliminar este cliente?')) return
    const { error } = await sb.from('clientes').delete().eq('id', id)
    if (error) {
      mostrarToast('Error al eliminar')
      return
    }
    mostrarToast('Cliente eliminado')
    cargar()
  }

  return (
    <div id="page-clientes" className="page active">
      <div className="page-header">
        <div>
          <h1>Clientes</h1>
          <p className="page-sub">Contactos del club.</p>
        </div>
        <button className="btn-add" onClick={abrirNuevo}>
          + Nuevo Cliente
        </button>
      </div>
      <div className="tabla-container">
        <div className="table-toolbar">
          <input
            className="search-input"
            placeholder="Buscar cliente"
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
          />
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Email</th>
                <th>Teléfono</th>
                <th>Fecha</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {clientes === null ? (
                <tr className="loading-row">
                  <td colSpan={5}>Cargando</td>
                </tr>
              ) : filtrados.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <Vacio icono="clientes" texto="Sin clientes" />
                  </td>
                </tr>
              ) : (
                filtrados.map(c => (
                  <tr key={c.id}>
                    <td>{c.nombre}</td>
                    <td>{c.email || '—'}</td>
                    <td>{c.telefono || '—'}</td>
                    <td>{new Date(c.created_at).toLocaleDateString('es-AR')}</td>
                    <td>
                      <button
                        className="btn-action btn-edit"
                        onClick={() => abrirEditar(c)}
                      >
                        Editar
                      </button>
                      <button
                        className="btn-action btn-delete"
                        onClick={() => eliminar(c.id)}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL CLIENTE */}
      <div
        className={`modal-overlay${modalAbierto ? ' open' : ''}`}
        onClick={e => {
          if (e.target === e.currentTarget) setModalAbierto(false)
        }}
      >
        <div className="modal-box">
          <h3>{editando ? 'Editar Cliente' : 'Nuevo Cliente'}</h3>
          <div className="form-group">
            <label>Nombre</label>
            <input
              type="text"
              placeholder="Nombre completo"
              value={form.nombre}
              onChange={e => setForm({ ...form, nombre: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              placeholder="email@ejemplo.com"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Teléfono</label>
            <input
              type="tel"
              placeholder="387 1234567"
              value={form.telefono}
              onChange={e => setForm({ ...form, telefono: e.target.value })}
            />
          </div>
          <div className="modal-actions">
            <button className="btn-cancel" onClick={() => setModalAbierto(false)}>
              Cancelar
            </button>
            <button className="btn-save" onClick={guardar}>
              Guardar
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}


/* ==================== NOTICIAS ==================== */

const CATEGORIAS_NOTICIA = ['Institucional', 'Fútbol Profesional', 'Primera Local', 'Fútbol Femenino', 'Inferiores', 'Escuelita', 'Futsal', 'Hockey', 'Voley', 'Polideportivo', 'Estadio', 'Obras', 'Socios']

// Secciones propias: cada una se ve en su página (/futbol/[rama], /polideportivo/[disciplina] o /socios). "Todas" es el panel principal.
const SECCIONES_NOTICIA: [string, string][] = [
  ['Fútbol Profesional', '/futbol/profesional'],
  ['Primera Local', '/futbol/primera-local'],
  ['Fútbol Femenino', '/futbol/femenino'],
  ['Inferiores', '/futbol/inferiores'],
  ['Escuelita', '/futbol/escuelita'],
  ['Futsal', '/futbol/futsal'],
  ['Hockey', '/polideportivo/hockey'],
  ['Voley', '/polideportivo/voley'],
  ['Socios', '/socios'],
]

const FORM_NOTICIA = {
  titulo: '',
  slug: '',
  bajada: '',
  contenido: '',
  imagen_url: '',
  categoria: 'Institucional',
  destacada: false,
  publicada: true,
}

const slugify = (t: string) =>
  t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 90)

function NoticiasTab({ mostrarToast }: { mostrarToast: (m: string) => void }) {
  const [noticias, setNoticias] = useState<Noticia[] | null>(null)
  const [modalAbierto, setModalAbierto] = useState(false)
  const [editando, setEditando] = useState<Noticia | null>(null)
  const [form, setForm] = useState(FORM_NOTICIA)
  const [subiendo, setSubiendo] = useState(false)
  const [busqueda, setBusqueda] = useState('')
  const [seccion, setSeccion] = useState('')

  const cargar = useCallback(async () => {
    const { data, error } = await sb
      .from('noticias')
      .select('*')
      .order('fecha_publicacion', { ascending: false })
    if (error) {
      mostrarToast('Error cargando noticias')
      return
    }
    setNoticias((data ?? []) as Noticia[])
  }, [mostrarToast])

  useEffect(() => {
    cargar()
  }, [cargar])

  const q = busqueda.toLowerCase()
  const deSeccion = (noticias ?? []).filter(n => !seccion || n.categoria === seccion)
  const filtradas = deSeccion.filter(
    n => n.titulo.toLowerCase().includes(q) || n.categoria.toLowerCase().includes(q),
  )
  const rutaSeccion = SECCIONES_NOTICIA.find(([s]) => s === seccion)?.[1]

  function abrirNuevo() {
    setEditando(null)
    setForm({ ...FORM_NOTICIA, categoria: seccion || FORM_NOTICIA.categoria })
    setModalAbierto(true)
  }

  function abrirEditar(n: Noticia) {
    setEditando(n)
    setForm({
      titulo: n.titulo,
      slug: n.slug,
      bajada: n.bajada ?? '',
      contenido: n.contenido,
      imagen_url: n.imagen_url ?? '',
      categoria: n.categoria,
      destacada: n.destacada,
      publicada: n.publicada,
    })
    setModalAbierto(true)
  }

  async function subirImagen(file: File) {
    setSubiendo(true)
    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
    const path = `${Date.now()}-${slugify(file.name.replace(/\.[^.]+$/, '')) || 'imagen'}.${ext}`
    const { error } = await sb.storage.from('noticias').upload(path, file, { contentType: file.type })
    setSubiendo(false)
    if (error) {
      mostrarToast('Error subiendo imagen')
      return
    }
    const { data } = sb.storage.from('noticias').getPublicUrl(path)
    setForm(f => ({ ...f, imagen_url: data.publicUrl }))
    mostrarToast('Imagen subida')
  }

  async function guardar() {
    const titulo = form.titulo.trim()
    const contenido = form.contenido.trim()
    const slug = slugify(form.slug.trim() || titulo)
    if (!titulo || !contenido || !slug) {
      mostrarToast('Título y contenido son obligatorios')
      return
    }
    const payload = {
      titulo,
      slug,
      bajada: form.bajada.trim() || null,
      contenido,
      imagen_url: form.imagen_url.trim() || null,
      categoria: form.categoria,
      destacada: form.destacada,
      publicada: form.publicada,
      updated_at: new Date().toISOString(),
    }
    const { error } = editando
      ? await sb.from('noticias').update(payload).eq('id', editando.id)
      : await sb.from('noticias').insert(payload)
    if (error) {
      mostrarToast(error.code === '23505' ? 'Ya existe una noticia con ese slug' : 'Error al guardar')
      return
    }
    mostrarToast(editando ? 'Noticia actualizada' : 'Noticia creada')
    setModalAbierto(false)
    cargar()
  }

  async function eliminar(id: string) {
    if (!confirm('¿Eliminar esta noticia?')) return
    const { error } = await sb.from('noticias').delete().eq('id', id)
    if (error) {
      mostrarToast('Error al eliminar')
      return
    }
    mostrarToast('Noticia eliminada')
    cargar()
  }

  return (
    <div id="page-noticias" className="page active">
      <div className="page-header">
        <div>
          <h1>{seccion ? `Noticias de ${seccion}` : 'Noticias'}</h1>
          <p className="page-sub">
            {seccion
              ? `Aparecen en ${rutaSeccion}, en la home y en /noticias.`
              : 'Panel principal: todas las noticias. Aparecen en la home y en /noticias.'}
          </p>
        </div>
        <button className="btn-add" onClick={abrirNuevo}>
          + Nueva noticia
        </button>
      </div>
      <div className="secciones-noticias" role="tablist" aria-label="Secciones de noticias">
        {[['', 'Todas'] as [string, string], ...SECCIONES_NOTICIA.map(([s]) => [s, s] as [string, string])].map(([valor, label]) => (
          <button
            key={label}
            role="tab"
            aria-selected={seccion === valor}
            className={`chip-seccion${seccion === valor ? ' activa' : ''}`}
            onClick={() => setSeccion(valor)}
          >
            {label}
            <span>{(noticias ?? []).filter(n => !valor || n.categoria === valor).length}</span>
          </button>
        ))}
      </div>
      {noticias && (
        <div className="stats-grid">
          <div className="stat-card"><p className="label">Total</p><p className="value">{deSeccion.length}</p></div>
          <div className="stat-card stat-verde"><p className="label">Publicadas</p><p className="value">{deSeccion.filter(n => n.publicada).length}</p></div>
          <div className="stat-card stat-rojo"><p className="label">Borradores</p><p className="value">{deSeccion.filter(n => !n.publicada).length}</p></div>
          <div className="stat-card stat-oro"><p className="label">Destacadas</p><p className="value">{deSeccion.filter(n => n.destacada).length}</p></div>
        </div>
      )}
      <div className="tabla-container">
        <div className="table-toolbar">
          <input
            className="search-input"
            placeholder="Buscar por título o categoría"
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
          />
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Noticia</th>
                <th>Categoría</th>
                <th>Estado</th>
                <th>Fecha</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {noticias === null ? (
                <tr className="loading-row">
                  <td colSpan={5}>Cargando</td>
                </tr>
              ) : filtradas.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <Vacio icono="noticias" texto={seccion ? `Todavía no hay noticias de ${seccion}` : 'Todavía no hay noticias'} />
                  </td>
                </tr>
              ) : (
                filtradas.map(n => (
                  <tr key={n.id}>
                    <td>
                      <div className="td-noticia">
                        {n.imagen_url ? <img src={n.imagen_url} alt="" /> : <span className="td-thumb-vacio" />}
                        <div>
                          <strong>{n.titulo}</strong>
                          <small>/noticias/{n.slug}</small>
                        </div>
                      </div>
                    </td>
                    <td><span className="badge badge-cat">{n.categoria}</span></td>
                    <td>
                      <span className={`badge ${n.publicada ? 'badge-activo' : 'badge-inactivo'}`}>
                        {n.publicada ? 'Publicada' : 'Borrador'}
                      </span>{' '}
                      {n.destacada && <span className="badge badge-tarjeta">Destacada</span>}
                    </td>
                    <td>{new Date(n.fecha_publicacion).toLocaleDateString('es-AR')}</td>
                    <td className="td-acciones">
                      <button className="btn-action btn-edit" onClick={() => abrirEditar(n)}>
                        Editar
                      </button>
                      <button className="btn-action btn-delete" onClick={() => eliminar(n.id)}>
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL NOTICIA */}
      <div
        className={`modal-overlay${modalAbierto ? ' open' : ''}`}
        onClick={e => {
          if (e.target === e.currentTarget) setModalAbierto(false)
        }}
      >
        <div className="modal-box" style={{ maxWidth: 680 }}>
          <h3>{editando ? 'Editar Noticia' : 'Nueva Noticia'}</h3>
          <div className="form-group">
            <label>Título</label>
            <input
              type="text"
              value={form.titulo}
              onChange={e => setForm({ ...form, titulo: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Slug (URL)</label>
            <input
              type="text"
              placeholder={slugify(form.titulo) || 'se-genera-del-titulo'}
              value={form.slug}
              onChange={e => setForm({ ...form, slug: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Bajada</label>
            <input
              type="text"
              value={form.bajada}
              onChange={e => setForm({ ...form, bajada: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Categoría (define en qué sección aparece)</label>
            <select
              value={form.categoria}
              onChange={e => setForm({ ...form, categoria: e.target.value })}
            >
              {CATEGORIAS_NOTICIA.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Imagen</label>
            <input
              type="file"
              accept="image/*"
              disabled={subiendo}
              onChange={e => e.target.files?.[0] && subirImagen(e.target.files[0])}
            />
            <input
              type="text"
              placeholder="O pegá una URL de imagen"
              style={{ marginTop: 8 }}
              value={form.imagen_url}
              onChange={e => setForm({ ...form, imagen_url: e.target.value })}
            />
            {form.imagen_url && (
              <img src={form.imagen_url} alt="" style={{ marginTop: 8, maxHeight: 140, borderRadius: 4 }} />
            )}
          </div>
          <div className="form-group">
            <label>Contenido (separá párrafos con una línea en blanco)</label>
            <textarea
              rows={10}
              value={form.contenido}
              onChange={e => setForm({ ...form, contenido: e.target.value })}
            />
          </div>
          <div className="form-group" style={{ display: 'flex', gap: 24 }}>
            <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                type="checkbox"
                style={{ width: 'auto' }}
                checked={form.publicada}
                onChange={e => setForm({ ...form, publicada: e.target.checked })}
              />
              Publicada
            </label>
            <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                type="checkbox"
                style={{ width: 'auto' }}
                checked={form.destacada}
                onChange={e => setForm({ ...form, destacada: e.target.checked })}
              />
              Destacada
            </label>
          </div>
          <div className="modal-actions">
            <button className="btn-cancel" onClick={() => setModalAbierto(false)}>
              Cancelar
            </button>
            <button className="btn-save" onClick={guardar} disabled={subiendo}>
              Guardar
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ==================== SOCIOS ==================== */

const FORM_CATEGORIA = { nombre: '', descripcion: '', precio: '0', beneficios: '', orden: '0', activa: true }

function SociosTab({ mostrarToast }: { mostrarToast: (m: string) => void }) {
  const [categorias, setCategorias] = useState<CategoriaSocio[] | null>(null)
  const [modalAbierto, setModalAbierto] = useState(false)
  const [editando, setEditando] = useState<CategoriaSocio | null>(null)
  const [form, setForm] = useState(FORM_CATEGORIA)

  const cargar = useCallback(async () => {
    const { data, error } = await sb
      .from('categorias_socios')
      .select('*')
      .order('orden', { ascending: true })
    if (error) {
      mostrarToast('Error cargando categorías')
      return
    }
    setCategorias((data ?? []) as CategoriaSocio[])
  }, [mostrarToast])

  useEffect(() => {
    cargar()
  }, [cargar])

  function abrirNuevo() {
    setEditando(null)
    setForm({ ...FORM_CATEGORIA, orden: String((categorias?.length ?? 0) + 1) })
    setModalAbierto(true)
  }

  function abrirEditar(c: CategoriaSocio) {
    setEditando(c)
    setForm({
      nombre: c.nombre,
      descripcion: c.descripcion ?? '',
      precio: String(c.precio_mensual),
      beneficios: c.beneficios.join('\n'),
      orden: String(c.orden),
      activa: c.activa,
    })
    setModalAbierto(true)
  }

  async function guardar() {
    const nombre = form.nombre.trim()
    const precio = Number(form.precio)
    if (!nombre || !Number.isFinite(precio) || precio < 0) {
      mostrarToast('Nombre y cuota válida son obligatorios')
      return
    }
    const payload = {
      nombre,
      descripcion: form.descripcion.trim() || null,
      precio_mensual: precio,
      beneficios: form.beneficios.split('\n').map(b => b.trim()).filter(Boolean),
      orden: Number(form.orden) || 0,
      activa: form.activa,
    }
    const { error } = editando
      ? await sb.from('categorias_socios').update(payload).eq('id', editando.id)
      : await sb.from('categorias_socios').insert(payload)
    if (error) {
      mostrarToast('Error al guardar')
      return
    }
    mostrarToast(editando ? 'Categoría actualizada' : 'Categoría creada')
    setModalAbierto(false)
    cargar()
  }

  async function eliminar(id: string) {
    if (!confirm('¿Eliminar esta categoría?')) return
    const { error } = await sb.from('categorias_socios').delete().eq('id', id)
    if (error) {
      mostrarToast('Error al eliminar')
      return
    }
    mostrarToast('Categoría eliminada')
    cargar()
  }

  return (
    <div id="page-socios" className="page active">
      <div className="page-header">
        <div>
          <h1>Socios</h1>
          <p className="page-sub">Categorías y cuotas que se muestran en /socios y en la home.</p>
        </div>
        <button className="btn-add" onClick={abrirNuevo}>
          + Nueva categoría
        </button>
      </div>
      {categorias === null ? (
        <p className="page-sub">Cargando</p>
      ) : categorias.length === 0 ? (
        <div className="tabla-container"><Vacio icono="socios" texto="Sin categorías" /></div>
      ) : (
        <div className="cats-grid">
          {categorias.map(c => (
            <article key={c.id} className={`cat-card${c.activa ? '' : ' oculta'}`}>
              <div className="cat-card-top">
                <div>
                  <h3>{c.nombre}</h3>
                  <p className="orden">Orden {c.orden}</p>
                </div>
                <span className={`badge ${c.activa ? 'badge-activo' : 'badge-inactivo'}`}>
                  {c.activa ? 'Visible' : 'Oculta'}
                </span>
              </div>
              <p className="cat-precio">
                ${Number(c.precio_mensual).toLocaleString('es-AR')} <small>/ mes</small>
              </p>
              {c.descripcion && <p className="cat-desc">{c.descripcion}</p>}
              <ul>
                {c.beneficios.map(b => <li key={b}>{b}</li>)}
              </ul>
              <div className="cat-card-acciones">
                <button className="btn-action btn-edit" onClick={() => abrirEditar(c)}>
                  Editar
                </button>
                <button className="btn-action btn-delete" onClick={() => eliminar(c.id)}>
                  Eliminar
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* MODAL CATEGORÍA */}
      <div
        className={`modal-overlay${modalAbierto ? ' open' : ''}`}
        onClick={e => {
          if (e.target === e.currentTarget) setModalAbierto(false)
        }}
      >
        <div className="modal-box" style={{ maxWidth: 600 }}>
          <h3>{editando ? 'Editar Categoría' : 'Nueva Categoría'}</h3>
          <div className="form-group">
            <label>Nombre</label>
            <input
              type="text"
              value={form.nombre}
              onChange={e => setForm({ ...form, nombre: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Descripción</label>
            <input
              type="text"
              value={form.descripcion}
              onChange={e => setForm({ ...form, descripcion: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Cuota mensual ($)</label>
            <input
              type="number"
              min="0"
              step="100"
              value={form.precio}
              onChange={e => setForm({ ...form, precio: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Beneficios (uno por línea)</label>
            <textarea
              rows={6}
              value={form.beneficios}
              onChange={e => setForm({ ...form, beneficios: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Orden</label>
            <input
              type="number"
              value={form.orden}
              onChange={e => setForm({ ...form, orden: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                type="checkbox"
                style={{ width: 'auto' }}
                checked={form.activa}
                onChange={e => setForm({ ...form, activa: e.target.checked })}
              />
              Visible en la web
            </label>
          </div>
          <div className="modal-actions">
            <button className="btn-cancel" onClick={() => setModalAbierto(false)}>
              Cancelar
            </button>
            <button className="btn-save" onClick={guardar}>
              Guardar
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ==================== CONSULTAS ==================== */

// shortcut: asume número argentino sin el 15; si viene con 15 el link puede fallar.
const aWhatsApp = (tel: string) => {
  const d = tel.replace(/[^0-9]/g, '')
  return d.startsWith('54') ? d : `549${d.replace(/^0/, '')}`
}

function ConsultasTab({ mostrarToast }: { mostrarToast: (m: string) => void }) {
  const [consultas, setConsultas] = useState<Consulta[] | null>(null)
  const [abierta, setAbierta] = useState<string | null>(null)

  const cargar = useCallback(async () => {
    const { data, error } = await sb.from('consultas').select('*').order('created_at', { ascending: false })
    if (error) {
      mostrarToast('Error cargando consultas')
      return
    }
    setConsultas((data ?? []) as Consulta[])
  }, [mostrarToast])

  useEffect(() => {
    cargar()
  }, [cargar])

  async function marcar(c: Consulta, leida: boolean) {
    const { error } = await sb.from('consultas').update({ leida }).eq('id', c.id)
    if (error) return mostrarToast('Error al actualizar')
    setConsultas(cs => (cs ?? []).map(x => (x.id === c.id ? { ...x, leida } : x)))
  }

  function abrir(c: Consulta) {
    setAbierta(abierta === c.id ? null : c.id)
    if (!c.leida) marcar(c, true)
  }

  async function eliminar(id: string) {
    if (!confirm('¿Eliminar esta consulta?')) return
    const { error } = await sb.from('consultas').delete().eq('id', id)
    if (error) return mostrarToast('Error al eliminar')
    mostrarToast('Consulta eliminada')
    cargar()
  }

  const sinLeer = (consultas ?? []).filter(c => !c.leida).length

  return (
    <div id="page-consultas" className="page active">
      <div className="page-header">
        <div>
          <h1>Consultas</h1>
          <p className="page-sub">Mensajes del formulario de contacto de la web. También llegan por email.</p>
        </div>
      </div>
      {consultas && (
        <div className="stats-grid">
          <div className="stat-card"><p className="label">Total</p><p className="value">{consultas.length}</p></div>
          <div className="stat-card stat-oro"><p className="label">Sin leer</p><p className="value">{sinLeer}</p></div>
        </div>
      )}
      <div className="tabla-container">
        {consultas === null ? (
          <p className="loading-row" style={{ padding: 40, textAlign: 'center' }}>Cargando</p>
        ) : consultas.length === 0 ? (
          <Vacio icono="consultas" texto="Todavía no llegaron consultas" />
        ) : (
          <ul className="consultas-lista">
            {consultas.map(c => (
              <li key={c.id} className={c.leida ? '' : 'nueva'}>
                <button type="button" className="consulta-fila" onClick={() => abrir(c)} aria-expanded={abierta === c.id}>
                  <span className="consulta-quien">
                    <strong>{c.nombre}</strong>
                    <small>{c.email}</small>
                    {c.telefono && <small>{c.telefono}</small>}
                  </span>
                  <span className="consulta-resumen">
                    {c.asunto && <span className="badge badge-cat">{c.asunto}</span>} {c.mensaje.slice(0, 90)}
                  </span>
                  <span className="consulta-fecha">
                    {new Date(c.created_at).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' })}
                  </span>
                </button>
                {abierta === c.id && (
                  <div className="consulta-detalle">
                    <p>{c.mensaje}</p>
                    <div className="consulta-acciones">
                      <a className="btn-action btn-edit" href={`mailto:${c.email}?subject=${encodeURIComponent('Re: tu consulta al Centro Juventud Antoniana')}`}>
                        Responder por email
                      </a>
                      {c.telefono && (
                        <a className="btn-action btn-edit" href={`https://wa.me/${aWhatsApp(c.telefono)}`} target="_blank" rel="noopener noreferrer">
                          WhatsApp
                        </a>
                      )}
                      <button className="btn-action btn-edit" onClick={() => marcar(c, false)}>Marcar como no leída</button>
                      <button className="btn-action btn-delete" onClick={() => eliminar(c.id)}>Eliminar</button>
                      {!c.email_enviado && <span className="badge badge-inactivo">El email de aviso no salió</span>}
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

/* ==================== ENCARGADOS ==================== */

// Encargado de cada disciplina del polideportivo: su WhatsApp sale en el botón "Contactar al encargado".
function EncargadosTab({ mostrarToast }: { mostrarToast: (m: string) => void }) {
  const [encargados, setEncargados] = useState<Encargado[] | null>(null)
  const [editando, setEditando] = useState<Encargado | null>(null)
  const [form, setForm] = useState({ nombre: '', telefono: '' })

  const cargar = useCallback(async () => {
    const { data, error } = await sb.from('encargados').select('*').order('orden')
    if (error) {
      mostrarToast('Error cargando encargados')
      return
    }
    setEncargados((data ?? []) as Encargado[])
  }, [mostrarToast])

  useEffect(() => {
    cargar()
  }, [cargar])

  function abrirEditar(e: Encargado) {
    setEditando(e)
    setForm({ nombre: e.nombre, telefono: e.telefono })
  }

  async function guardar() {
    if (!editando) return
    if (!form.nombre.trim()) return mostrarToast('Falta el nombre')
    const telefono = form.telefono.trim() ? aWhatsApp(form.telefono) : ''
    if (telefono && telefono.length < 12) return mostrarToast('Revisá el teléfono (con código de área)')
    const { error } = await sb.from('encargados')
      .update({ nombre: form.nombre.trim(), telefono, updated_at: new Date().toISOString() })
      .eq('clave', editando.clave)
    if (error) return mostrarToast('Error al guardar')
    mostrarToast('Encargado actualizado')
    setEditando(null)
    cargar()
  }

  return (
    <div id="page-encargados" className="page active">
      <div className="page-header">
        <div>
          <h1>Encargados</h1>
          <p className="page-sub">El botón &quot;Contactar al encargado&quot; del Polideportivo abre el WhatsApp de cada uno. Sin teléfono, queda el formulario por email.</p>
        </div>
      </div>
      <div className="tabla-container">
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Disciplina</th>
                <th>Encargado</th>
                <th>WhatsApp</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {encargados === null ? (
                <tr className="loading-row"><td colSpan={4}>Cargando</td></tr>
              ) : encargados.length === 0 ? (
                <tr><td colSpan={4}><Vacio icono="encargados" texto="Sin encargados cargados" /></td></tr>
              ) : (
                encargados.map(e => (
                  <tr key={e.clave}>
                    <td>{e.disciplina}</td>
                    <td>{e.nombre || '—'}</td>
                    <td>{e.telefono ? `+${e.telefono}` : '—'}</td>
                    <td>
                      <button className="btn-action btn-edit" onClick={() => abrirEditar(e)}>Editar</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div
        className={`modal-overlay${editando ? ' open' : ''}`}
        onClick={e => {
          if (e.target === e.currentTarget) setEditando(null)
        }}
      >
        <div className="modal-box">
          <h3>Encargado de {editando?.disciplina}</h3>
          <div className="form-group">
            <label>Nombre</label>
            <input type="text" placeholder="Nombre y apellido" value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} />
          </div>
          <div className="form-group">
            <label>WhatsApp</label>
            <input type="tel" placeholder="387 5123456" value={form.telefono} onChange={e => setForm({ ...form, telefono: e.target.value })} />
          </div>
          <div className="modal-actions">
            <button className="btn-cancel" onClick={() => setEditando(null)}>Cancelar</button>
            <button className="btn-save" onClick={guardar}>Guardar</button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ==================== HORARIOS DE SECRETARÍA ==================== */

const HORARIO_VACIO = { dias: '', cerrado: false, desde_1: '', hasta_1: '', desde_2: '', hasta_2: '', orden: '' }

const textoHorario = (h: Horario) =>
  turnos(h).map(([d, a]) => `${horaLarga(d)} a ${horaLarga(a)}`).join(' y ') || 'Cerrado'

function HorariosTab({ mostrarToast }: { mostrarToast: (m: string) => void }) {
  const [horarios, setHorarios] = useState<Horario[] | null>(null)
  const [modalAbierto, setModalAbierto] = useState(false)
  const [editando, setEditando] = useState<Horario | null>(null)
  const [form, setForm] = useState(HORARIO_VACIO)

  const cargar = useCallback(async () => {
    const { data, error } = await sb.from('horarios_secretaria').select('*').order('orden')
    if (error) {
      mostrarToast('Error cargando horarios')
      return
    }
    setHorarios((data ?? []) as Horario[])
  }, [mostrarToast])

  useEffect(() => {
    cargar()
  }, [cargar])

  function abrirNuevo() {
    setEditando(null)
    setForm({ ...HORARIO_VACIO, orden: String((horarios?.length ?? 0) + 1) })
    setModalAbierto(true)
  }

  function abrirEditar(h: Horario) {
    setEditando(h)
    setForm({
      dias: h.dias,
      cerrado: turnos(h).length === 0,
      desde_1: h.desde_1 ?? '',
      hasta_1: h.hasta_1 ?? '',
      desde_2: h.desde_2 ?? '',
      hasta_2: h.hasta_2 ?? '',
      orden: String(h.orden),
    })
    setModalAbierto(true)
  }

  // El pie de las páginas estáticas se regenera con los horarios nuevos.
  async function avisarSitio() {
    const { data } = await sb.auth.getSession()
    if (data.session) await refrescarSitio(data.session.access_token).catch(() => {})
  }

  async function guardar() {
    const dias = form.dias.trim()
    if (!dias) return mostrarToast('Faltan los días')
    const pares = form.cerrado
      ? []
      : [[form.desde_1, form.hasta_1], [form.desde_2, form.hasta_2]].filter(([d, a]) => d || a)
    if (!form.cerrado && pares.length === 0) return mostrarToast('Cargá al menos un turno o marcá Cerrado')
    if (pares.some(([d, a]) => !d || !a)) return mostrarToast('Completá desde y hasta en cada turno')
    if (pares.some(([d, a]) => d >= a)) return mostrarToast('Cada turno tiene que terminar después de empezar')
    pares.sort(([a], [b]) => a.localeCompare(b))
    const [t1, t2] = pares
    const payload = {
      dias,
      desde_1: t1?.[0] ?? null,
      hasta_1: t1?.[1] ?? null,
      desde_2: t2?.[0] ?? null,
      hasta_2: t2?.[1] ?? null,
      orden: Number(form.orden) || 0,
      updated_at: new Date().toISOString(),
    }
    const { error } = editando
      ? await sb.from('horarios_secretaria').update(payload).eq('id', editando.id)
      : await sb.from('horarios_secretaria').insert(payload)
    if (error) return mostrarToast('Error al guardar')
    mostrarToast(editando ? 'Horario actualizado' : 'Horario agregado')
    setModalAbierto(false)
    cargar()
    avisarSitio()
  }

  async function eliminar(id: string) {
    if (!confirm('¿Eliminar este horario?')) return
    const { error } = await sb.from('horarios_secretaria').delete().eq('id', id)
    if (error) return mostrarToast('Error al eliminar')
    mostrarToast('Horario eliminado')
    cargar()
    avisarSitio()
  }

  const hora = (campo: 'desde_1' | 'hasta_1' | 'desde_2' | 'hasta_2', label: string) => (
    <div className="form-group">
      <label>{label}</label>
      <input type="time" value={form[campo]} onChange={e => setForm({ ...form, [campo]: e.target.value })} />
    </div>
  )

  return (
    <div id="page-horarios" className="page active">
      <div className="page-header">
        <div>
          <h1>Horarios</h1>
          <p className="page-sub">Horarios de secretaría que se muestran en la portada y en el pie de todas las páginas.</p>
        </div>
        <button className="btn-add" onClick={abrirNuevo}>
          + Agregar días
        </button>
      </div>
      <div className="tabla-container">
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Días</th>
                <th>Horario</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {horarios === null ? (
                <tr className="loading-row"><td colSpan={3}>Cargando</td></tr>
              ) : horarios.length === 0 ? (
                <tr><td colSpan={3}><Vacio icono="horarios" texto="Sin horarios cargados" /></td></tr>
              ) : (
                horarios.map(h => (
                  <tr key={h.id}>
                    <td>{h.dias}</td>
                    <td>{textoHorario(h)}</td>
                    <td className="td-acciones">
                      <button className="btn-action btn-edit" onClick={() => abrirEditar(h)}>Editar</button>
                      <button className="btn-action btn-delete" onClick={() => eliminar(h.id)}>Eliminar</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div
        className={`modal-overlay${modalAbierto ? ' open' : ''}`}
        onClick={e => {
          if (e.target === e.currentTarget) setModalAbierto(false)
        }}
      >
        <div className="modal-box">
          <h3>{editando ? 'Editar horario' : 'Nuevo horario'}</h3>
          <div className="form-group">
            <label>Días</label>
            <input type="text" placeholder="Miércoles a viernes" value={form.dias} onChange={e => setForm({ ...form, dias: e.target.value })} />
          </div>
          <div className="form-group">
            <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input type="checkbox" style={{ width: 'auto' }} checked={form.cerrado} onChange={e => setForm({ ...form, cerrado: e.target.checked })} />
              Cerrado
            </label>
          </div>
          {!form.cerrado && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, alignItems: 'end' }}>
                {hora('desde_1', 'Primer turno, desde')}
                {hora('hasta_1', 'Hasta')}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, alignItems: 'end' }}>
                {hora('desde_2', 'Segundo turno, desde')}
                {hora('hasta_2', 'Hasta')}
              </div>
              {(form.desde_2 || form.hasta_2) && (
                <button className="btn-action btn-delete" style={{ marginLeft: 0, marginBottom: 16 }} onClick={() => setForm({ ...form, desde_2: '', hasta_2: '' })}>
                  Quitar segundo turno
                </button>
              )}
            </>
          )}
          <div className="form-group">
            <label>Orden</label>
            <input type="number" value={form.orden} onChange={e => setForm({ ...form, orden: e.target.value })} />
          </div>
          <div className="modal-actions">
            <button className="btn-cancel" onClick={() => setModalAbierto(false)}>Cancelar</button>
            <button className="btn-save" onClick={guardar}>Guardar</button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ==================== FOTOS DEL POLIDEPORTIVO ==================== */

type Encuadre = Pick<FotoPoli, 'pos_x' | 'pos_y' | 'zoom'>

const limitar = (n: number) => Math.round(Math.min(100, Math.max(0, n)) * 10) / 10

const TECLAS_ENCUADRE: Record<string, [number, number]> = {
  ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2],
}

// Achica la foto antes de subirla (lado mayor 1600 px, WebP) para que el carrusel cargue rápido.
async function achicarFoto(file: File): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file)
    const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height))
    const c = document.createElement('canvas')
    c.width = Math.round(bmp.width * k)
    c.height = Math.round(bmp.height * k)
    c.getContext('2d')?.drawImage(bmp, 0, 0, c.width, c.height)
    return await new Promise<Blob>(r => c.toBlob(b => r(b ?? file), 'image/webp', 0.82))
  } catch {
    return file
  }
}

// Foto con la misma proporción y encuadre que tiene en la web.
// Con onMover se arrastra (o se mueve con las flechas del teclado) para elegir qué parte se ve.
function MarcoFoto({ url, encuadre, medida, onMover }: {
  url: string
  encuadre: Encuadre
  medida: readonly [number, number]
  onMover?: (dx: number, dy: number) => void
}) {
  const ultimo = useRef<{ x: number; y: number } | null>(null)

  function arrastrar(e: ReactPointerEvent<HTMLDivElement>) {
    if (!ultimo.current || !onMover) return
    const caja = e.currentTarget.getBoundingClientRect()
    const img = e.currentTarget.querySelector('img')
    const nw = img?.naturalWidth || caja.width
    const nh = img?.naturalHeight || caja.height
    const escala = Math.max(caja.width / nw, caja.height / nh) * encuadre.zoom
    // Lo que sobra de la foto fuera del marco: arrastrar todo ese sobrante recorre la foto de punta a punta.
    const sobraX = Math.max(nw * escala - caja.width, 40)
    const sobraY = Math.max(nh * escala - caja.height, 40)
    onMover(((e.clientX - ultimo.current.x) / sobraX) * 100, ((e.clientY - ultimo.current.y) / sobraY) * 100)
    ultimo.current = { x: e.clientX, y: e.clientY }
  }

  return (
    <div
      className={`marco-foto${onMover ? ' marco-mover' : ''}`}
      style={{ aspectRatio: `${medida[0]} / ${medida[1]}` }}
      {...(onMover && {
        tabIndex: 0,
        'aria-label': 'Encuadre de la foto: arrastrala o movela con las flechas del teclado',
        onPointerDown: (e: ReactPointerEvent<HTMLDivElement>) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          ultimo.current = { x: e.clientX, y: e.clientY }
        },
        onPointerMove: arrastrar,
        onPointerUp: () => { ultimo.current = null },
        onPointerCancel: () => { ultimo.current = null },
        onKeyDown: (e: { key: string; preventDefault: () => void }) => {
          const paso = TECLAS_ENCUADRE[e.key]
          if (!paso) return
          e.preventDefault()
          onMover(...paso)
        },
      })}
    >
      <img src={url} alt="" draggable={false} style={estiloFoto(encuadre)} />
    </div>
  )
}

// Carrusel de fotos de cada disciplina en /polideportivo. Lo gestionan prensa y admin.
function FotosPoliTab({ mostrarToast }: { mostrarToast: (m: string) => void }) {
  const [fotos, setFotos] = useState<FotoPoli[] | null>(null)
  const [clave, setClave] = useState<string>(CARRUSELES_POLI[0].clave)
  const [subiendo, setSubiendo] = useState(false)
  const [editando, setEditando] = useState<FotoPoli | null>(null)
  const [guardando, setGuardando] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const cargar = useCallback(async () => {
    const { data, error } = await sb.from('fotos_polideportivo').select('*').order('orden')
    if (error) {
      mostrarToast('Error cargando fotos')
      return
    }
    setFotos((data ?? []) as FotoPoli[])
  }, [mostrarToast])

  useEffect(() => {
    cargar()
  }, [cargar])

  const carrusel = CARRUSELES_POLI.find(c => c.clave === clave) ?? CARRUSELES_POLI[0]
  const lista = (fotos ?? []).filter(f => f.disciplina === clave)

  async function subir(archivos: File[]) {
    if (!archivos.length) return
    setSubiendo(true)
    let orden = lista.reduce((m, f) => Math.max(m, f.orden), 0)
    let fallidas = 0
    let ultima: FotoPoli | null = null
    for (const [i, archivo] of archivos.entries()) {
      const foto = await achicarFoto(archivo)
      const ext = foto.type === 'image/webp' ? 'webp' : archivo.name.split('.').pop()?.toLowerCase() || 'jpg'
      const nombre = slugify(archivo.name.replace(/\.[^.]+$/, '')) || 'foto'
      const path = `polideportivo/${clave}/${Date.now()}-${i}-${nombre}.${ext}`
      const { error } = await sb.storage.from('noticias').upload(path, foto, { contentType: foto.type || archivo.type })
      if (error) {
        fallidas++
        continue
      }
      const url = sb.storage.from('noticias').getPublicUrl(path).data.publicUrl
      const { data, error: errorFila } = await sb
        .from('fotos_polideportivo')
        .insert({ disciplina: clave, url, orden: ++orden })
        .select()
        .single()
      if (errorFila) fallidas++
      else ultima = data as FotoPoli
    }
    setSubiendo(false)
    mostrarToast(
      fallidas
        ? `No se pudieron subir ${fallidas} de ${archivos.length} fotos`
        : archivos.length > 1 ? 'Fotos subidas' : 'Foto subida',
    )
    await cargar()
    // Con una sola foto se abre directo el encuadre.
    if (archivos.length === 1 && ultima) setEditando(ultima)
  }

  async function mover(f: FotoPoli, paso: -1 | 1) {
    const i = lista.indexOf(f)
    if (!lista[i + paso]) return
    const nueva = [...lista]
    ;[nueva[i], nueva[i + paso]] = [nueva[i + paso], nueva[i]]
    const res = await Promise.all(
      nueva.map((x, n) => (x.orden === n + 1 ? null : sb.from('fotos_polideportivo').update({ orden: n + 1 }).eq('id', x.id))),
    )
    if (res.some(r => r?.error)) mostrarToast('Error al reordenar')
    cargar()
  }

  async function eliminar(f: FotoPoli) {
    if (!confirm('¿Eliminar esta foto del carrusel?')) return
    const { error } = await sb.from('fotos_polideportivo').delete().eq('id', f.id)
    if (error) {
      mostrarToast('Error al eliminar')
      return
    }
    // Si se subió desde el panel, se borra también el archivo.
    const ruta = f.url.split('/object/public/noticias/')[1]
    if (ruta) await sb.storage.from('noticias').remove([decodeURIComponent(ruta)])
    mostrarToast('Foto eliminada')
    cargar()
  }

  async function guardarEncuadre() {
    if (!editando) return
    setGuardando(true)
    const { error } = await sb
      .from('fotos_polideportivo')
      .update({ pos_x: editando.pos_x, pos_y: editando.pos_y, zoom: editando.zoom })
      .eq('id', editando.id)
    setGuardando(false)
    if (error) {
      mostrarToast('Error al guardar')
      return
    }
    mostrarToast('Encuadre guardado')
    setEditando(null)
    cargar()
  }

  const moverEncuadre = (dx: number, dy: number) =>
    setEditando(f => f && { ...f, pos_x: limitar(f.pos_x - dx), pos_y: limitar(f.pos_y - dy) })

  return (
    <div id="page-fotos" className="page active">
      <div className="page-header">
        <div>
          <h1>Fotos del Polideportivo</h1>
          <p className="page-sub">
            El carrusel de cada disciplina en /polideportivo. Cada foto se ve con la misma proporción que en la web; con Encuadrar elegís qué parte se ve.
          </p>
        </div>
        <button className="btn-add" disabled={subiendo} onClick={() => inputRef.current?.click()}>
          {subiendo ? 'Subiendo fotos' : '+ Subir fotos'}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={e => {
            const archivos = Array.from(e.target.files ?? [])
            e.target.value = ''
            subir(archivos)
          }}
        />
      </div>

      <div className="secciones-noticias" role="tablist" aria-label="Disciplinas del polideportivo">
        {CARRUSELES_POLI.map(c => (
          <button
            key={c.clave}
            role="tab"
            aria-selected={clave === c.clave}
            className={`chip-seccion${clave === c.clave ? ' activa' : ''}`}
            onClick={() => setClave(c.clave)}
          >
            {c.titulo} <span>{(fotos ?? []).filter(f => f.disciplina === c.clave).length}</span>
          </button>
        ))}
      </div>

      {fotos === null ? (
        <p className="fotos-poli-cargando">Cargando</p>
      ) : lista.length === 0 ? (
        <div className="tabla-container">
          <Vacio icono="fotos" texto="Esta disciplina no tiene fotos. Mientras tanto, en la web no se muestra su carrusel." />
        </div>
      ) : (
        <div className="fotos-poli">
          {lista.map((f, i) => (
            <div key={f.id} className="foto-poli">
              <MarcoFoto url={f.url} encuadre={f} medida={carrusel.compu} />
              <div className="foto-poli-pie">
                <span className="foto-poli-num">Foto {i + 1}</span>
                <div className="foto-poli-acciones">
                  <button className="btn-action btn-edit" onClick={() => setEditando(f)}>Encuadrar</button>
                  <button className="btn-action btn-edit" disabled={i === 0} onClick={() => mover(f, -1)}>Antes</button>
                  <button className="btn-action btn-edit" disabled={i === lista.length - 1} onClick={() => mover(f, 1)}>Después</button>
                  <button className="btn-action btn-delete" onClick={() => eliminar(f)}>Eliminar</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div
        className={`modal-overlay${editando ? ' open' : ''}`}
        onClick={e => {
          if (e.target === e.currentTarget) setEditando(null)
        }}
      >
        <div className="modal-box modal-encuadre">
          <h3>Encuadre de la foto</h3>
          <p className="encuadre-ayuda">Arrastrá la foto para elegir qué parte se ve y usá el zoom para acercarla. Así va a quedar en la web.</p>
          {editando && (
            <div className="encuadre-vistas">
              {([['Computadora', carrusel.compu], ['Celular', carrusel.celu]] as const).map(([etiqueta, medida]) => (
                <div key={etiqueta} className="encuadre-vista" style={{ '--ancho': medida[0] } as CSSProperties}>
                  <small>{etiqueta}</small>
                  <MarcoFoto url={editando.url} encuadre={editando} medida={medida} onMover={moverEncuadre} />
                </div>
              ))}
            </div>
          )}
          <div className="form-group">
            <label htmlFor="zoom-foto">Zoom {editando ? `${Math.round(editando.zoom * 100)}%` : ''}</label>
            <input
              id="zoom-foto"
              type="range"
              min={1}
              max={2.5}
              step={0.05}
              value={editando?.zoom ?? 1}
              onChange={e => setEditando(f => f && { ...f, zoom: Number(e.target.value) })}
            />
          </div>
          <div className="modal-actions">
            <button className="btn-cancel btn-centrar" onClick={() => setEditando(f => f && { ...f, pos_x: 50, pos_y: 50, zoom: 1 })}>
              Centrar
            </button>
            <button className="btn-cancel" onClick={() => setEditando(null)}>Cancelar</button>
            <button className="btn-save" disabled={guardando} onClick={guardarEncuadre}>Guardar</button>
          </div>
        </div>
      </div>
    </div>
  )
}
