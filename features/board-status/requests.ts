import { http } from '@/lib/service'

export type CreateBoardStatusPayload = {
  id?: string
  name: string
  color: string
  order: number
  boardId?: string
  createdAt?: string
  updatedAt?: string
}

export async function createBoardStatus(payload: CreateBoardStatusPayload) {
  await http.post('board-status', payload)
}
