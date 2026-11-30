'use client'

import { useState, useRef, useId } from 'react'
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

  const uid = useId()
  const inputId = `img-url-${uid}`
  const fileId = `img-file-${uid}`
  const errorId = `img-error-${uid}`

  return (
    <div>
      {label && <label htmlFor={inputId} className="mb-1 block text-sm font-medium">{label}</label>}
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <input
            id={inputId}
            type="text"
            dir="ltr"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={t('https://... أو رفع', 'https://... or upload')}
            aria-describedby={error ? errorId : undefined}
            className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <label htmlFor={fileId} aria-disabled={uploading} className={`flex shrink-0 items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm transition-colors focus-within:outline-2 focus-within:outline-primary ${uploading ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:border-primary hover:text-primary'}`}>
          {uploading ? <Loader2 size={16} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <Upload size={16} aria-hidden="true" />}
          <span className="sr-only">{t('رفع صورة', 'Upload image')}</span>
          <input ref={inputRef} id={fileId} type="file" accept=".jpg,.jpeg,.png,.gif,.webp,.pdf,image/jpeg,image/png,image/gif,image/webp,application/pdf" onChange={handleFile} disabled={uploading} className="sr-only" aria-label={t('اختر ملف صورة', 'Choose an image file')} aria-describedby={error ? errorId : undefined} />
        </label>
        {value && (
          <button type="button" onClick={() => onChange('')} aria-label={t('إزالة الصورة', 'Remove image')} className="rounded-lg p-2 text-text-muted hover:text-red-500 focus-visible:outline-2 focus-visible:outline-primary">
            <X size={16} aria-hidden="true" />
          </button>
        )}
      </div>
      {error && <p id={errorId} role="alert" className="mt-1 text-xs text-red-500">{error}</p>}
      {value && (
        <div className="mt-2 overflow-hidden rounded-lg border border-border">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt={t('معاينة الصورة المرفوعة', 'Uploaded image preview')} className="max-h-32 w-full object-cover"
            onError={(e) => { ((e.target as HTMLImageElement).closest('div') as HTMLElement).style.display = 'none' }} />
        </div>
      )}
    </div>
  )
}
