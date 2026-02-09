import type { AxiosError } from 'axios'
import type { ApiErrorBody } from '../types'

export function getErrorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'response' in error) {
    const ax = error as AxiosError<ApiErrorBody>
    const data = ax.response?.data
    if (data?.message) return data.message
    if (data?.errors && typeof data.errors === 'object') {
      const parts = Object.entries(data.errors).map(
        ([field, msg]) => `${field}: ${msg}`
      )
      return parts.length > 0 ? parts.join('; ') : 'Validation failed'
    }
  }
  if (error instanceof Error) return error.message
  return 'An error occurred'
}
