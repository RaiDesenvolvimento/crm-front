export const goalKeys = {
  all: ['goals'] as const,
  list: (params?: unknown) => [...goalKeys.all, 'list', params] as const,
  detail: (id: string | number) => [...goalKeys.all, 'detail', id] as const,
}
