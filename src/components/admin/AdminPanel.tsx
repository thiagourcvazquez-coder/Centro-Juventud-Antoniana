'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { CategoriaSocio, Cliente, Noticia } from '@/lib/types'

type Tab = 'noticias' | 'socios' | 'clientes'

const sb = createClient()

export default function AdminPanel() {
  const router = useRouter()
  const [tab, setTab] = useState<Tab>('noticias')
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
            <small>Panel de gestión</small>
          </span>
        </div>
        <nav className="sidebar-nav">
          {(
            [
              ['noticias', '📰', 'Noticias'],
              ['socios', '🎟️', 'Socios'],
              ['clientes', '👥', 'Clientes'],
            ] as [Tab, string, string][]
          ).map(([key, icono, label]) => (
            <button
              key={key}
              className={`nav-item${tab === key ? ' active' : ''}`}
              onClick={() => setTab(key)}
            >
              <span className="nav-icon">{icono}</span>
              <span className="nav-label">{label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <button className="btn-logout" onClick={logout}>
            ⏻ Cerrar sesión
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <main className="main">
        {tab === 'noticias' && <NoticiasTab mostrarToast={mostrarToast} />}
        {tab === 'socios' && <SociosTab mostrarToast={mostrarToast} />}
        {tab === 'clientes' && <ClientesTab mostrarToast={mostrarToast} />}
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
    mostrarToast(editando ? '✅ Cliente actualizado' : '✅ Cliente creado')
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
    mostrarToast('✅ Cliente eliminado')
    cargar()
  }

  return (
    <div id="page-clientes" className="page active">
      <div className="page-header">
        <h1>Clientes</h1>
        <button className="btn-add" onClick={abrirNuevo}>
          + Nuevo Cliente
        </button>
      </div>
      <div className="tabla-container">
        <div className="table-toolbar">
          <input
            className="search-input"
            placeholder="🔍 Buscar cliente..."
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
                  <td colSpan={5}>Cargando...</td>
                </tr>
              ) : filtrados.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <div className="empty-state">
                      <div className="icon">👥</div>
                      <p>Sin clientes</p>
                    </div>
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
              placeholder="387..."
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

const CATEGORIAS_NOTICIA = ['Institucional', 'Fútbol Profesional', 'Primera Local', 'Fútbol Femenino', 'Inferiores', 'Escuelita', 'Futsal', 'Polideportivo', 'Estadio', 'Obras', 'Socios']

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

  function abrirNuevo() {
    setEditando(null)
    setForm(FORM_NOTICIA)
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
    mostrarToast('✅ Imagen subida')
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
    mostrarToast(editando ? '✅ Noticia actualizada' : '✅ Noticia creada')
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
    mostrarToast('✅ Noticia eliminada')
    cargar()
  }

  return (
    <div id="page-noticias" className="page active">
      <div className="page-header">
        <h1>Noticias</h1>
        <button className="btn-add" onClick={abrirNuevo}>
          + Nueva Noticia
        </button>
      </div>
      <div className="tabla-container">
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Título</th>
                <th>Categoría</th>
                <th>Estado</th>
                <th>Fecha</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {noticias === null ? (
                <tr className="loading-row">
                  <td colSpan={5}>Cargando...</td>
                </tr>
              ) : noticias.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <div className="empty-state">
                      <div className="icon">📰</div>
                      <p>Sin noticias</p>
                    </div>
                  </td>
                </tr>
              ) : (
                noticias.map(n => (
                  <tr key={n.id}>
                    <td>{n.titulo}</td>
                    <td>{n.categoria}</td>
                    <td>
                      <span className={`badge ${n.publicada ? 'badge-activo' : 'badge-inactivo'}`}>
                        {n.publicada ? 'Publicada' : 'Borrador'}
                      </span>{' '}
                      {n.destacada && <span className="badge badge-tarjeta">Destacada</span>}
                    </td>
                    <td>{new Date(n.fecha_publicacion).toLocaleDateString('es-AR')}</td>
                    <td>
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
            <label>Categoría</label>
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
              placeholder="o pegá una URL de imagen"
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
    mostrarToast(editando ? '✅ Categoría actualizada' : '✅ Categoría creada')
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
    mostrarToast('✅ Categoría eliminada')
    cargar()
  }

  return (
    <div id="page-socios" className="page active">
      <div className="page-header">
        <h1>Categorías de Socios</h1>
        <button className="btn-add" onClick={abrirNuevo}>
          + Nueva Categoría
        </button>
      </div>
      <div className="tabla-container">
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Orden</th>
                <th>Nombre</th>
                <th>Cuota mensual</th>
                <th>Beneficios</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {categorias === null ? (
                <tr className="loading-row">
                  <td colSpan={6}>Cargando...</td>
                </tr>
              ) : categorias.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <div className="empty-state">
                      <div className="icon">🎟️</div>
                      <p>Sin categorías</p>
                    </div>
                  </td>
                </tr>
              ) : (
                categorias.map(c => (
                  <tr key={c.id}>
                    <td>{c.orden}</td>
                    <td>{c.nombre}</td>
                    <td>${Number(c.precio_mensual).toLocaleString('es-AR')}</td>
                    <td>{c.beneficios.length}</td>
                    <td>
                      <span className={`badge ${c.activa ? 'badge-activo' : 'badge-inactivo'}`}>
                        {c.activa ? 'Activa' : 'Oculta'}
                      </span>
                    </td>
                    <td>
                      <button className="btn-action btn-edit" onClick={() => abrirEditar(c)}>
                        Editar
                      </button>
                      <button className="btn-action btn-delete" onClick={() => eliminar(c.id)}>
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
