export type ApiBGColor =
  | "BG_BLUE_500"
  | "BG_YELLOW_500"
  | "BG_ORANGE_500"
  | "BG_RED_500"
  | "BG_GREEN_500"
  | "BG_PURPLE_500"
  | "BG_PINK_500"
  | "BG_GRAY_500"

// Se quiser deixar mais estrito, use template literals:
export type BgClass   = `bg-${string}-${number}` | `bg-${string}-${2 | 3 | 4 | 5 | 6 | 7 | 8 | 9}00`
export type TextClass = `text-${string}-${number}`

// Stage retornado pela API (pode vir com tokens ou classes, então use string)
export type StageApi = {
  id: string
  name: string
  key: string
  color: string      // ex: "BG_BLUE_500" ou "bg-blue-500"
  textColor: string  // ex: "TEXT_BLUE_700" ou "text-blue-700"
  bgColor: string    // ex: "BG_BLUE_50"  ou "bg-blue-50"
  order: number
  boardId: string
  createdAt: string
  updatedAt: string
}

// Item do payload NOVO (criação em lote) — usa classes Tailwind
export type StageCreateItem = {
  name: string
  color: BgClass       // ex: "bg-blue-500"
  textColor: TextClass // ex: "text-blue-700"
  bgColor: BgClass     // ex: "bg-blue-50"
  order: number
}

// Payload NOVO aceito pelo endpoint POST /api/board-status
export type CreateStagesBatchInput = {
  boardId: string
  stages: StageCreateItem[]
}
