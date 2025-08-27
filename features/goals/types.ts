export type GoalAssignee = "general" | "user" | "department" | "DEPARTMENT"

export type GoalType = "leads" | "contacts" | "prospecting" | "proposals" | "deals" | "DEALS"
export type GoalStatus = "active" | "completed" | "overdue"

export interface Goal {
  id: string
  name: string
  type: GoalType
  target: number
  current: number
  startDate: string
  endDate: string
  status: GoalStatus
  assignedTo: GoalAssignee
  userId?: string
  userName?: string
  departmentId?: string
  departmentName?: string
}

export type ListGoalsParams = {
  assignedTo?: GoalAssignee
  userId?: string
  departmentId?: string
  type?: GoalType
}

export type CreateGoalInput = {
  name: string
  type: GoalType
  target: number
  startDate: string
  endDate: string
  assignedTo: GoalAssignee
  userId?: string
  departmentId?: string
}
