import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api } from './api.js'

export function useAsync(fn, deps = []) {
  const [state, setState] = useState({ loading: true, data: null, error: null })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(() => {
    setState(s => ({ ...s, loading: true }))
    return fn()
      .then(data => setState({ loading: false, data, error: null }))
      .catch(error => setState({ loading: false, data: null, error }))
  }, deps)
  useEffect(() => { run() }, [run])
  return { ...state, reload: run }
}

const FALLBACK = {
  brand_name: 'Travel Umroh', tagline: 'Penyelenggara perjalanan ibadah umrah', whatsapp: '',
  address: '', email: '', instagram: '', ppiu_number: '', hours: ''
}
const SettingsCtx = createContext({ settings: FALLBACK, reload: () => {} })
export const useSettings = () => useContext(SettingsCtx)

export function SettingsProvider({ children }) {
  const { data, reload } = useAsync(() => api.getSettings(), [])
  const settings = { ...FALLBACK, ...(data || {}) }
  useEffect(() => { document.title = settings.brand_name + ' | Paket umrah' }, [settings.brand_name])
  return <SettingsCtx.Provider value={{ settings, reload }}>{children}</SettingsCtx.Provider>
}
