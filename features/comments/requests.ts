import { http } from "@/lib/service"
import type { CreateCommentPayload, CreateCommentResponse, CommentApi, CreateReplyPayload } from "./types"


export async function createComment(payload: CreateCommentPayload): Promise<CommentApi> {
const { data } = await http.post<CreateCommentResponse>("/comments", payload)
if (data && typeof (data as any).comment === "object") {
return (data as any).comment as CommentApi
}
return data as CommentApi
}

export async function replyToComment(
  payload: CreateReplyPayload
): Promise<CreateCommentResponse> {
  const { data } = await http.post("/comments", payload)
  return data
}