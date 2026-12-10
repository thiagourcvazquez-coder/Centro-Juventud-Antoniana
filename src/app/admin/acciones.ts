'use server'

import { revalidatePath } from 'next/cache'
import { createPublicClient } from '@/lib/supabase/public'

// Los horarios salen en el pie de todas las páginas, también en las estáticas (historia, estatuto).
// Después de editarlos, el panel llama a esto para que esas páginas se regeneren con los datos nuevos.
export async function refrescarSitio(token: string) {
  const { data } = await createPublicClient().auth.getUser(token)
  if (!data.user) return
  revalidatePath('/', 'layout')
}
