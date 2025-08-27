import { STAGE_COLOR } from "./ui/colors";
import type { ColumnCreateDTO, ColumnRecord, ColumnUI } from "@/types/columns"

export function buildColumnPayload(
  input: ColumnCreateDTO,
  opts?: { now?: Date }
): { persist: ColumnRecord; ui: ColumnUI } {
  const now = (opts?.now ?? new Date()).toISOString()
  const id = (globalThis.crypto?.randomUUID?.() ?? Date.now().toString())

  const order = typeof input.order === "number" ? input.order : 0

  const persist: ColumnRecord = {
    id,
    name: input.name.trim(),
    color: input.color,
    order,
    boardId: input.boardId,
    createdAt: now,
    updatedAt: now,
  }

  const colorClasses = STAGE_COLOR[persist.color]

  const ui: ColumnUI = {
    ...persist,
    classes: {
      dot: colorClasses.dot,
      text: colorClasses.text,
      bg: colorClasses.bg,
      badge: colorClasses.badge,
    },
  }

  // Log didático do objeto montado
  // (o que vai para o banco e o que a UI usa)
  // eslint-disable-next-line no-console
  console.log("[COLUMN/PERSIST]", persist)
  // eslint-disable-next-line no-console
  console.log("[COLUMN/UI]", ui)

  return { persist, ui }
}
