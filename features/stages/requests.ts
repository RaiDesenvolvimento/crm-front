import { api } from "@/lib/api-client"

export type StageApi = {
  id: string
  name: string
  key: string
  color: string
  textColor: string
  bgColor: string
  order: number
  boardId: string
  createdAt: string
  updatedAt: string
}

export type CreateStageInput = {
  boardId: string
  stages: {
    name: string
    color: string
    textColor: string
    bgColor: string
  }[]
}

export async function listStages(): Promise<StageApi[]> {
  const { data } = await api.get<StageApi[]>('stages')
  return data.sort((a, b) => a.order - b.order)
}

export async function createStage(input: CreateStageInput): Promise<StageApi[]> {
  const { data } = await api.post("criar/stages", input)
  return data
}