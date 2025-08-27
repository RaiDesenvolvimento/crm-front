import { useMutation, type UseMutationOptions } from "@tanstack/react-query"
import { createComment, replyToComment } from "./requests"
import type { CreateCommentPayload, CreateCommentResponse, CreateReplyPayload } from "./types"
import type { CommentApi } from "./types"


export type UseCreateCommentOptions = Omit<
UseMutationOptions<CommentApi, unknown, CreateCommentPayload>,
"mutationFn" | "mutationKey"
>

export function useCreateComment(options?: UseCreateCommentOptions) {
return useMutation<CommentApi, unknown, CreateCommentPayload>({
mutationKey: ["comments", "create"],
mutationFn: createComment,
...options,
})
}

export function useReplyComment(
  options?: UseMutationOptions<CreateCommentResponse, unknown, CreateReplyPayload>
) {
  return useMutation({ mutationFn: replyToComment, ...options })
}