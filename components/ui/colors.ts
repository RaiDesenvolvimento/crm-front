import type { StageColorKey } from "@/types/columns"

export const STAGE_COLOR: Record<StageColorKey, {
  dot: string; text: string; bg: string; badge: string
}> = {
  blue:   { dot: "bg-blue-500",   text: "text-blue-700",   bg: "bg-blue-50",   badge: "bg-blue-100 text-blue-700" },
  green:  { dot: "bg-green-500",  text: "text-green-700",  bg: "bg-green-50",  badge: "bg-green-100 text-green-700" },
  amber:  { dot: "bg-amber-500",  text: "text-amber-700",  bg: "bg-amber-50",  badge: "bg-amber-100 text-amber-700" },
  orange: { dot: "bg-orange-500", text: "text-orange-700", bg: "bg-orange-50", badge: "bg-orange-100 text-orange-700" },
  red:    { dot: "bg-red-500",    text: "text-red-700",    bg: "bg-red-50",    badge: "bg-red-100 text-red-700" },
  purple: { dot: "bg-purple-500", text: "text-purple-700", bg: "bg-purple-50", badge: "bg-purple-100 text-purple-700" },
  pink:   { dot: "bg-pink-500",   text: "text-pink-700",   bg: "bg-pink-50",   badge: "bg-pink-100 text-pink-700" },
  gray:   { dot: "bg-gray-500",   text: "text-gray-700",   bg: "bg-gray-50",   badge: "bg-gray-100 text-gray-700" },
  yellow: { dot: "bg-yellow-500", text: "text-yellow-700", bg: "bg-yellow-50", badge: "bg-yellow-100 text-yellow-700" },
}
