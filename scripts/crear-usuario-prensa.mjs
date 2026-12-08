// Crea (o pasa a rol prensa) un usuario del panel. Prensa solo ve y crea noticias.
// Uso: node --env-file=.env.local scripts/crear-usuario-prensa.mjs <email> <contraseña>
import { createClient } from '@supabase/supabase-js'

const [email, password] = process.argv.slice(2)
if (!email || !password) throw new Error('Uso: node --env-file=.env.local scripts/crear-usuario-prensa.mjs <email> <contraseña>')

const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)
const { data: lista, error: e1 } = await sb.auth.admin.listUsers({ perPage: 1000 })
if (e1) throw e1
const existente = lista.users.find(u => u.email?.toLowerCase() === email.toLowerCase())

const { error } = existente
  ? await sb.auth.admin.updateUserById(existente.id, { password, app_metadata: { rol: 'prensa' } })
  : await sb.auth.admin.createUser({ email, password, email_confirm: true, app_metadata: { rol: 'prensa' } })
if (error) throw error
console.log(`${existente ? 'Actualizado' : 'Creado'}: ${email} con rol prensa`)
