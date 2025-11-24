import { request } from '@/utils/request'

// 群组响应
export interface GroupResponse {
  id: number
  name: string
  avatar: string
  description: string
  ownerId: number
  ownerUsername: string
  ownerNickname: string
  memberCount: number
  maxMemberCount: number
  createTime: string
}

// 群成员响应
export interface GroupMemberResponse {
  userId: number
  username: string
  nickname: string
  avatar: string
  role: string
  groupNickname?: string
  joinTime: string
}

// 创建群组请求
export interface CreateGroupRequest {
  name: string
  avatar?: string
  description?: string
  memberIds: number[]
}

// 更新群组请求
export interface UpdateGroupRequest {
  name?: string
  avatar?: string
  description?: string
}

// 创建群组
export const createGroup = (data: CreateGroupRequest) => {
  return request.post<GroupResponse>('/group', data)
}

// 邀请成员加入群组
export const inviteMembers = (groupId: number, memberIds: number[]) => {
  return request.post(`/group/${groupId}/invite`, { memberIds })
}

// 获取群组信息
export const getGroupInfo = (groupId: number) => {
  return request.get<GroupResponse>(`/group/${groupId}`)
}

// 获取我的群组列表
export const getMyGroups = () => {
  return request.get<GroupResponse[]>('/group/my')
}

// 更新群组信息
export const updateGroupInfo = (groupId: number, data: UpdateGroupRequest) => {
  return request.put<GroupResponse>(`/group/${groupId}`, data)
}

// 获取群成员列表
export const getGroupMembers = (groupId: number) => {
  return request.get<GroupMemberResponse[]>(`/group/${groupId}/members`)
}

// 搜索群组
export const searchGroups = (keyword: string) => {
  return request.get<GroupResponse[]>('/group/search', { params: { keyword } })
}

// 加入群组
export const joinGroup = (groupId: number) => {
  return request.post(`/group/${groupId}/join`)
}
