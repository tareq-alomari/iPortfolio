'use client'

import { useEffect, useState } from 'react'
import { settings as api } from '@/lib/api'
import type { Settings } from '@/lib/types'
import { Save } from 'lucide-react'

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Settings>({})
  const [key, setKey] = useState('')
  const [value, setValue] = useState('')
  const [msg, setMsg] = useState('')

  useEffect(() => { api.get().then(setSettings).catch(console.error) }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await api.update(key, value)
      setMsg(`Updated: ${key}`)
      setKey('')
      setValue('')
      const updated = await api.get()
      setSettings(updated)
    } catch (err: any) {
      setMsg(`Error: ${err.message}`)
    }
    setTimeout(() => setMsg(''), 3000)
  }

  const handleInlineUpdate = async (k: string, v: any) => {
    await api.update(k, v)
    const updated = await api.get()
    setSettings(updated)
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Settings</h1>

      {/* Current settings */}
      <div className="mb-8 overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-surface-alt text-left">
            <tr>
              <th className="px-4 py-3 font-medium">Key</th>
              <th className="px-4 py-3 font-medium">Value</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {Object.entries(settings).map(([k, v]) => (
              <tr key={k}>
                <td className="px-4 py-3 font-medium">{k}</td>
                <td className="px-4 py-3">
                  <input
                    value={typeof v === 'string' ? v : JSON.stringify(v)}
                    onChange={(e) => handleInlineUpdate(k, e.target.value)}
                    className="w-full rounded border border-transparent bg-transparent px-2 py-1 outline-none hover:border-border focus:border-primary"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add/Update setting */}
      <form onSubmit={handleSubmit} className="rounded-xl border border-border p-6">
        <h2 className="mb-4 font-semibold">Add / Update Setting</h2>
        <div className="mb-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">Key</label>
            <input required value={key} onChange={(e) => setKey(e.target.value)}
              className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-primary" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Value</label>
            <input required value={value} onChange={(e) => setValue(e.target.value)}
              className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-primary" />
          </div>
        </div>
        <button type="submit" className="flex items-center gap-1 rounded-lg bg-primary px-4 py-2 text-sm text-white">
          <Save size={16} /> Save
        </button>
        {msg && <p className="mt-2 text-sm text-text-muted">{msg}</p>}
      </form>
    </div>
  )
}
