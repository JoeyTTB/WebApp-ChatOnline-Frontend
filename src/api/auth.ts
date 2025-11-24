import { request } from '@/utils/request'

export interface LoginParams {
  username: string
  password: string
}

export interface RegisterParams {
  username: string
  password: string
  confirmPassword: string
}

export interface LoginResponse {
  token: string
  userInfo: {
    id: string
    username: string
    nickname: string
    avatar: string
  }
}

// 用户登录
export const login = (data: LoginParams) => {
  return request.post<LoginResponse>('/auth/login', data)
}

// 用户注册
export const register = (data: RegisterParams) => {
  return request.post('/auth/register', data)
}

// 用户登出
export const logout = () => {
  return request.post('/auth/logout')
}

// 获取当前用户信息
export const getUserInfo = () => {
  return request.get('/user/info')
}
