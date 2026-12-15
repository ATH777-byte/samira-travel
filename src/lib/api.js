import { createClient } from '@supabase/supabase-js'
import { demoApi } from './demo.js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY
const sb = url && key ? createClient(url, key) : null

const ok = ({ data, error }) => {
  if (error) throw new Error(error.message)
  return data
}

const supabaseApi = {
  mode: 'supabase',
  async getSettings() { return ok(await sb.from('settings').select('*').eq('id', 1).single()) },
  async saveSettings(s) { return ok(await sb.from('settings').update({ ...s, id: undefined }).eq('id', 1).select().single()) },

  async listPackages({ activeOnly } = {}) {
    let q = sb.from('packages').select('*').order('departure_date')
    if (activeOnly) q = q.eq('is_active', true)
    return ok(await q)
  },
  async getPackage(slug) { return ok(await sb.from('packages').select('*').eq('slug', slug).eq('is_active', true).maybeSingle()) },
  async savePackage(p) {
    const { id, created_at, ...row } = p
    ok(id ? await sb.from('packages').update(row).eq('id', id) : await sb.from('packages').insert(row))
  },
  async deletePackage(id) { ok(await sb.from('packages').delete().eq('id', id)) },

  async listProducts({ activeOnly } = {}) {
    let q = sb.from('products').select('*').order('sort_order')
    if (activeOnly) q = q.eq('is_active', true)
    return ok(await q)
  },
  async saveProduct(p) {
    const { id, created_at, ...row } = p
    ok(id ? await sb.from('products').update(row).eq('id', id) : await sb.from('products').insert(row))
  },
  async deleteProduct(id) { ok(await sb.from('products').delete().eq('id', id)) },

  // Tanpa .select(): pengunjung boleh menambah data tetapi tidak boleh membaca data orang lain.
  async createInquiry(i) { ok(await sb.from('inquiries').insert(i)) },
  async listInquiries() { return ok(await sb.from('inquiries').select('*').order('created_at', { ascending: false })) },
  async updateInquiry(id, patch) { ok(await sb.from('inquiries').update(patch).eq('id', id)) },
  async deleteInquiry(id) { ok(await sb.from('inquiries').delete().eq('id', id)) },

  auth: {
    async getUser() {
      const { data } = await sb.auth.getSession()
      if (!data.session) return null
      const { data: isAdmin } = await sb.rpc('is_admin')
      return isAdmin ? { email: data.session.user.email } : null
    },
    async signIn(email, password) {
      const { error } = await sb.auth.signInWithPassword({ email, password })
      if (error) throw new Error('Email atau kata sandi salah.')
      const { data: isAdmin } = await sb.rpc('is_admin')
      if (!isAdmin) {
        await sb.auth.signOut()
        throw new Error('Akun ini belum terdaftar sebagai admin.')
      }
      return { email }
    },
    async signOut() { await sb.auth.signOut() }
  }
}

export const api = sb ? supabaseApi : demoApi
