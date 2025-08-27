export type StageColorKey =
  | "blue" | "green" | "amber" | "orange" | "red" | "purple" | "pink" | "gray" | "yellow"

export interface ColumnRecord {
  id: string
  boardId?: string
  name: string
  color: StageColorKey   
  order: number
  createdAt: string
  updatedAt: string
}

export interface ColumnCreateDTO {
  name: string
  color: StageColorKey
  order?: number
  boardId?: string
}

export interface ColumnUI extends ColumnRecord {
  classes: { dot: string; text: string; bg: string; badge: string }
}
