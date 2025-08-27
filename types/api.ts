export type Paginated<T> = {
  data: T[]
  page: number
  perPage: number
  total: number
}

export type Id = string | number

/** Quando a API envolve um envelope genérico */
export type ApiEnvelope<T> = {
  success: boolean
  data: T
}

export type ApiError = {
  success: false
  error: string
}
