export interface CommentApi {
  id: string
  leadId: string
  parentId?: string | null
  content: string
  createdAt: string
  updatedAt?: string
  createdBy?: string | null
  createdByEmail?: string | null
}

export type CreateCommentResponse = CommentApi | { comment: CommentApi }

export interface CreateCommentPayload {
  leadId: string
  content: string
  parentId?: string | null
}

export interface CreateReplyPayload {
  leadId: string
  parentId: string
  content: string
}

export function isWrappedComment(
  r: CreateCommentResponse
): r is { comment: CommentApi } {
  return !!(r as any)?.comment
}

export function unwrapComment(r: CreateCommentResponse): CommentApi {
  return isWrappedComment(r) ? r.comment : (r as CommentApi)
}
