import type { StageColorKey, ApiBGColor } from "./types"

const MAP: Record<StageColorKey, ApiBGColor> = {
  blue:   "BG_BLUE_500",
  yellow: "BG_YELLOW_500",
  orange: "BG_ORANGE_500",
  red:    "BG_RED_500",
  green:  "BG_GREEN_500",
  purple: "BG_PURPLE_500",
  pink:   "BG_PINK_500",
  gray:   "BG_GRAY_500",
}

export function colorKeyToApiBG(key: StageColorKey): ApiBGColor {
  return MAP[key] ?? "BG_BLUE_500"
}
