import { request } from '@/utils/request'

// 用户信息接口
export interface UserInfo {
  id: number | string
  username: string
  nickname: string
  avatar: string
  signature?: string
  gender?: string
  birthday?: string
  region?: string
  createTime?: string
}

// 更新用户信息参数
export interface UpdateUserInfoParams {
  nickname?: string
  avatar?: string
  signature?: string
  gender?: string
  birthday?: string
  region?: string
}

// 修改密码参数
export interface UpdatePasswordParams {
  oldPassword: string
  newPassword: string
  confirmPassword: string
}

// 搜索用户参数
export interface SearchUserParams {
  keyword: string
  page?: number
  size?: number
}

// 文件上传响应
export interface FileUploadResponse {
  url: string
  fileName: string
  fileSize: number
  contentType: string
}

// 获取当前用户信息
export const getCurrentUserInfo = () => {
  return request.get<UserInfo>('/user/info')
}

// 获取指定用户信息
export const getUserInfo = (userId: number) => {
  return request.get<UserInfo>(`/user/${userId}`)
}

// 更新用户信息
export const updateUserInfo = (data: UpdateUserInfoParams) => {
  return request.put<UserInfo>('/user/info', data)
}

// 修改密码
export const updatePassword = (data: UpdatePasswordParams) => {
  return request.put('/user/password', data)
}

// 搜索用户
export const searchUsers = (data: SearchUserParams) => {
  return request.post<UserInfo[]>('/user/search', data)
}

// 上传头像
export const uploadAvatar = (file: File) => {
  const formData = new FormData()
  formData.append('file', file)
  return request.post<FileUploadResponse>('/upload/avatar', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// 上传文件
export const uploadFile = (file: File) => {
  const formData = new FormData()
  formData.append('file', file)
  return request.post<FileUploadResponse>('/upload/file', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}
