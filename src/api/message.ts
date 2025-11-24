import { request } from '@/utils/request'

// 消息响应
export interface MessageResponse {
  id: number
  fromUserId: number
  fromUsername: string
  fromNickname: string
  fromAvatar: string
  chatType: string
  toUserId: number
  toGroupId: number
  content: string
  contentType: string
  fileId: number
  isRecalled: number
  mentionedUserIds?: string  // @提醒的用户ID列表（JSON格式）
  createTime: string
}

// 发送消息请求
export interface SendMessageRequest {
  chatType: string
  toUserId?: number
  toGroupId?: number
  content: string
  contentType: string
  fileId?: number
  mentionedUserIds?: string  // @提醒的用户ID列表（JSON格式）
}

// 发送消息
export const sendMessage = (data: SendMessageRequest) => {
  return request.post<MessageResponse>('/message/send', data)
}

// 获取历史消息
export const getHistoryMessages = (conversationId: number, page: number = 1, size: number = 20) => {
  return request.get<MessageResponse[]>('/message/history', {
    params: { conversationId, page, size }
  })
}

// 标记消息为已读
export const markMessagesAsRead = (conversationId: number) => {
  return request.put('/message/read', null, {
    params: { conversationId }
  })
}
