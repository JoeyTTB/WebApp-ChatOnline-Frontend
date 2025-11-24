import { request } from '@/utils/request'

// 会话响应
export interface ConversationResponse {
  id: number
  type: string
  targetId: number
  targetName: string
  targetAvatar: string
  lastMessage: string
  lastMessageTime: string
  unreadCount: number
}

// 获取会话列表
export const getConversationList = () => {
  return request.get<ConversationResponse[]>('/conversation/list')
}

// 创建或获取会话
export const createConversation = (type: string, targetId: number) => {
  return request.post<number>('/conversation', null, {
    params: { type, targetId }
  })
}

// 删除会话
export const deleteConversation = (id: number) => {
  return request.delete(`/conversation/${id}`)
}
