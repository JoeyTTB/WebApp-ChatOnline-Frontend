import { request } from '@/utils/request'
import type { UserInfo } from './user'

// 好友申请参数
export interface SendFriendRequestParams {
  friendId: number | string
  message?: string
}

// 处理好友申请参数
export interface HandleFriendRequestParams {
  requestId: number
  action: 'accept' | 'reject'
}

// 好友申请响应
export interface FriendRequestResponse {
  id: number
  fromUserId: number
  fromUsername: string
  fromNickname: string
  fromAvatar: string
  message: string
  status: string
  createTime: string
}

// 好友信息响应
export interface FriendResponse {
  id: number
  friendId: number
  username: string
  nickname: string
  avatar: string
  signature: string
  remark: string
  gender?: string
  birthday?: string
  region?: string
  createTime: string
}

// 发送好友申请
export const sendFriendRequest = (data: SendFriendRequestParams) => {
  return request.post('/friend/request', data)
}

// 处理好友申请
export const handleFriendRequest = (data: HandleFriendRequestParams) => {
  return request.post('/friend/handle', data)
}

// 获取收到的好友申请列表
export const getFriendRequests = () => {
  return request.get<FriendRequestResponse[]>('/friend/requests')
}

// 获取发出的好友申请列表
export const getSentFriendRequests = () => {
  return request.get<FriendRequestResponse[]>('/friend/requests/sent')
}

// 获取好友列表
export const getFriendList = () => {
  return request.get<FriendResponse[]>('/friend/list')
}

// 删除好友
export const deleteFriend = (friendId: number) => {
  return request.delete(`/friend/${friendId}`)
}

// 更新好友备注
export const updateFriendRemark = (friendId: number, remark: string) => {
  return request.put(`/friend/${friendId}/remark`, null, {
    params: { remark }
  })
}
