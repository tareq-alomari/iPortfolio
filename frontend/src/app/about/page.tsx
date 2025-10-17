'use client'

import { useEffect, useState } from 'react'
import { useLocale } from '@/context/LocaleContext'
import { settings as api, skills as skillsApi } from '@/lib/api'
import type { Settings, Skill } from '@/lib/types'
import { Code2, Database, Cpu, Wrench, Terminal } from 'lucide-react'

const catIcons: Record<string, any> = {
  language: Code2, database: Database, ai: Cpu, devops: Terminal, tool: Wrench,
}

export default function AboutPage() {
  const { locale, t } = useLocale()
  const [settings, setSettings] = useState<Settings>({})
  const [skills, setSkills] = useState<Skill[]>([])

  useEffect(() => {
    api.get().then(setSettings).catch(console.error)
    skillsApi.list().then(setSkills).catch(console.error)
  }, [])

  const groups = skills.reduce<Record<string, Skill[]>>((acc, s) => {
    ;(acc[s.category] ||= []).push(s)
    return acc
  }, {})

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="mb-2 text-3xl font-bold">{t('عني', 'About Me')}</h1>
      <p className="mb-8 text-text-muted">
        {locale === 'ar'
          ? (settings.about_text_ar || 'مهندس برمجيات')
          : (settings.about_text_en || 'Backend Software Engineer')}
      </p>

      {/* Bio */}
      <section className="mb-12">
        <p className="text-lg leading-relaxed text-text-muted">
          {locale === 'ar'
            ? 'طالب بكالوريوس علوم حاسوب في جامعة إب (2022-2026). مهندس برمجيات واجهات خلفية شغوف ببناء أنظمة قابلة للتوسع. أمتلك خبرة في .NET (C#)، Django، Node.js، وقواعد البيانات PostgreSQL.'
            : 'Computer Science student at the University of Ibb (2022-2026). Backend software engineer passionate about building scalable systems. Experienced in .NET (C#), Django, Node.js, and PostgreSQL databases.'}
        </p>
      </section>

      {/* Skills Matrix */}
      <section className="mb-12">
        <h2 className="mb-6 text-2xl font-bold">{t('المهارات', 'Skills')}</h2>
        <div className="grid gap-6 sm:grid-cols-2">
          {Object.entries(groups).map(([cat, items]) => {
            const Icon = catIcons[cat] || Code2
            return (
              <div key={cat} className="rounded-xl border border-border p-5">
                <div className="mb-4 flex items-center gap-2">
                  <Icon size={18} className="text-primary" />
                  <h3 className="font-semibold capitalize">{cat}</h3>
                </div>
                <div className="space-y-3">
                  {items.map((s) => (
                    <div key={s.id}>
                      <div className="mb-1 flex items-center justify-between text-sm">
                        <span>{s.name}</span>
                        <span className="text-text-muted">{s.proficiency}/5</span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-gray-200">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${(s.proficiency / 5) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Education */}
      <section>
        <h2 className="mb-6 text-2xl font-bold">{t('التعليم', 'Education')}</h2>
        <div className="rounded-xl border border-border p-6">
          <h3 className="font-semibold">{t('بكالوريوس علوم حاسوب', 'B.Sc. Computer Science')}</h3>
          <p className="text-sm text-text-muted">{t('جامعة إب، 2022-2026', 'University of Ibb, 2022-2026')}</p>
        </div>
      </section>
    </div>
  )
}
