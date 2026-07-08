'use client'

import { useState, useRef } from 'react'
import { useLocale } from '@/context/LocaleContext'
import { upload as uploadApi } from '@/lib/api'
import { Upload, X, Loader2 } from 'lucide-react'

interface ImageUploaderProps {
  value: string
  onChange: (url: string) => void
  label?: string
}

export function ImageUploader({ value, onChange, label }: ImageUploaderProps) {
  const { t } = useLocale()
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError(t('الرجاء اختيار ملف صورة', 'Please select an image file'))
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError(t('الملف كبير جداً (الحد الأقصى 5MB)', 'File too large (max 5MB)'))
      return
    }
    setUploading(true)
    setError('')
    try {
      const res = await uploadApi.upload(file)
      onChange(res.url)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <div>
      {label && <label className="mb-1 block text-sm font-medium">{label}</label>}
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={t('https://... أو رفع', 'https://... or upload')}
            className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-primary"
          />
        </div>
        <label className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm transition-colors hover:border-primary hover:text-primary">
          {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
          <input ref={inputRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
        </label>
        {value && (
          <button onClick={() => onChange('')} className="rounded-lg p-2 text-text-muted hover:text-red-500">
            <X size={16} />
          </button>
        )}
      </div>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
      {value && (
        <div className="mt-2 overflow-hidden rounded-lg border border-border">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="preview" className="max-h-32 w-full object-cover"
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }} />
        </div>
      )}
    </div>
  )
}
