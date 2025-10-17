'use client'

import { useEffect, useState } from 'react'
import { skills as api } from '@/lib/api'
import type { Skill } from '@/lib/types'
import { Plus, Pencil, Trash2 } from 'lucide-react'

export default function AdminSkillsPage() {
  const [skills, setSkills] = useState<Skill[]>([])
  const [showForm, setShowForm] = useState(false)
  const [edit, setEdit] = useState<Skill | null>(null)
  const [form, setForm] = useState({ name: '', category: '', proficiency: 3, icon: '' })

  const load = () => api.list().then(setSkills).catch(console.error)
  useEffect(() => { load() }, [])

  const resetForm = () => { setForm({ name: '', category: '', proficiency: 3, icon: '' }); setEdit(null); setShowForm(false) }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (edit) {
      await api.update(edit.id, { ...form, display_order: edit.display_order })
    } else {
      await api.create(form)
    }
    resetForm()
    load()
  }

  const handleEdit = (s: Skill) => { setEdit(s); setForm({ name: s.name, category: s.category, proficiency: s.proficiency, icon: s.icon || '' }); setShowForm(true) }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this skill?')) return
    await api.remove(id)
    load()
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Skills</h1>
        <button onClick={() => { resetForm(); setShowForm(true) }} className="flex items-center gap-1 rounded-lg bg-primary px-4 py-2 text-sm text-white">
          <Plus size={16} /> Add Skill
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-8 rounded-xl border border-border p-6">
          <div className="mb-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-sm font-medium">Name</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-primary" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Category</label>
              <input required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-primary" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Proficiency (1-5)</label>
              <input type="number" min={1} max={5} value={form.proficiency} onChange={(e) => setForm({ ...form, proficiency: +e.target.value })}
                className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-primary" />
            </div>
          </div>
          <div className="flex gap-3">
            <button type="submit" className="rounded-lg bg-primary px-4 py-2 text-sm text-white">
              {edit ? 'Update' : 'Create'}
            </button>
            <button type="button" onClick={resetForm} className="rounded-lg border border-border px-4 py-2 text-sm">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-surface-alt text-left">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Proficiency</th>
              <th className="px-4 py-3 font-medium">Order</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {skills.map((s) => (
              <tr key={s.id} className="hover:bg-surface-alt">
                <td className="px-4 py-3 font-medium">{s.name}</td>
                <td className="px-4 py-3 text-text-muted">{s.category}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-20 overflow-hidden rounded-full bg-gray-200">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${(s.proficiency / 5) * 100}%` }} />
                    </div>
                    <span className="text-xs text-text-muted">{s.proficiency}/5</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-text-muted">{s.display_order}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(s)} className="rounded p-1 text-text-muted hover:text-primary"><Pencil size={16} /></button>
                    <button onClick={() => handleDelete(s.id)} className="rounded p-1 text-text-muted hover:text-red-500"><Trash2 size={16} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
