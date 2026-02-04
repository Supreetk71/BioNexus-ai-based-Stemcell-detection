import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// API helpers
export function getApiBaseUrl() {
  if (typeof window !== 'undefined') {
    return (window as any).__API_BASE_URL__ || process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000'
  }
  return process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000'
}

export async function uploadCsv(sampleType: string, file: File) {
  const baseUrl = getApiBaseUrl()
  const endpoint = `${baseUrl}/api/upload/${sampleType}`

  const formData = new FormData()
  formData.append('file', file)

  const response = await fetch(endpoint, {
    method: 'POST',
    body: formData,
  })

  if (!response.ok) {
    const text = await response.text().catch(() => '')
    throw new Error(text || `Upload failed with status ${response.status}`)
  }

  return response.json() as Promise<{ message: string; matches: any[] }>
}
