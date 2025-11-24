/**
 * WebSocket连接管理
 */

import SockJS from 'sockjs-client'
import { Client } from '@stomp/stompjs'
import type { StompSubscription } from '@stomp/stompjs'
import type { MessageResponse } from '@/api/message'

export type MessageCallback = (message: MessageResponse) => void
export type ConversationUpdateCallback = (conversationId: number) => void
export type UnreadCountCallback = (count: number) => void

class WebSocketManager {
  private client: Client | null = null
  private connected = false
  private reconnectTimer: number | null = null
  private subscriptions: Map<string, StompSubscription> = new Map()
  
  // 回调函数
  private messageCallbacks: Set<MessageCallback> = new Set()
  private conversationCallbacks: Set<ConversationUpdateCallback> = new Set()
  private unreadCountCallbacks: Set<UnreadCountCallback> = new Set()
  
  /**
   * 连接WebSocket
   */
  connect(userId: number, token: string) {
    if (this.connected) {
      console.warn('WebSocket已连接')
      return
    }
    
    console.log('开始连接WebSocket...', userId)
    
    // 创建SockJS连接（注意：后端context-path是/api）
    const socket = new SockJS('http://localhost:8080/api/ws')
    
    // 创建STOMP客户端
    this.client = new Client({
      webSocketFactory: () => socket as any,
      connectHeaders: {
        'Authorization': `Bearer ${token}`,
        'userId': userId.toString()
      },
      debug: (str: string) => {
        console.log('STOMP:', str)
      },
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      
      onConnect: () => {
        console.log('✅ WebSocket连接成功')
        console.log('📡 用户ID:', userId)
        this.connected = true
        this.subscribe(userId)
      },
      
      onDisconnect: () => {
        console.log('WebSocket断开连接')
        this.connected = false
        this.subscriptions.clear()
      },
      
      onStompError: (frame: any) => {
        console.error('STOMP错误:', frame)
      },
      
      onWebSocketError: (event: any) => {
        console.error('WebSocket错误:', event)
      }
    })
    
    // 激活连接
    this.client.activate()
  }
  
  /**
   * 订阅消息
   */
  private subscribe(userId: number) {
    if (!this.client) return
    
    // 订阅新消息
    // 注意：/user/queue/messages 会自动路由到当前用户的会话
    // Spring WebSocket会根据Principal（username）自动匹配
    console.log('📬 订阅消息通道: /user/queue/messages (userId:', userId, ')')
    const messageSub = this.client.subscribe(
      '/user/queue/messages',  // 不需要指定userId，Spring自动路由
      (message: any) => {
        try {
          const data = JSON.parse(message.body) as MessageResponse
          console.log('📨 收到新消息:', data)
          console.log('🔔 触发', this.messageCallbacks.size, '个回调')
          
          // 触发回调
          this.messageCallbacks.forEach(callback => callback(data))
        } catch (error) {
          console.error('❌ 解析消息失败:', error)
        }
      }
    )
    this.subscriptions.set('messages', messageSub)
    console.log('✅ 消息订阅成功')
    
    // 订阅会话更新
    const conversationSub = this.client.subscribe(
      '/user/queue/conversation',  // 不需要指定userId
      (message: any) => {
        try {
          const data = JSON.parse(message.body)
          console.log('收到会话更新:', data)
          
          if (data.conversationId) {
            this.conversationCallbacks.forEach(callback => 
              callback(data.conversationId)
            )
          }
        } catch (error) {
          console.error('解析会话更新失败:', error)
        }
      }
    )
    this.subscriptions.set('conversation', conversationSub)
    
    // 订阅未读数更新
    const unreadSub = this.client.subscribe(
      '/user/queue/unread',  // 不需要指定userId
      (message: any) => {
        try {
          const data = JSON.parse(message.body)
          console.log('收到未读数更新:', data)
          
          if (typeof data.count === 'number') {
            this.unreadCountCallbacks.forEach(callback => 
              callback(data.count)
            )
          }
        } catch (error) {
          console.error('解析未读数更新失败:', error)
        }
      }
    )
    this.subscriptions.set('unread', unreadSub)
    
    console.log('订阅完成')
  }
  
  /**
   * 断开连接
   */
  disconnect() {
    if (this.client) {
      this.client.deactivate()
      this.client = null
    }
    
    this.connected = false
    this.subscriptions.clear()
    
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
    
    console.log('WebSocket已断开')
  }
  
  /**
   * 注册消息回调
   */
  onMessage(callback: MessageCallback) {
    this.messageCallbacks.add(callback)
    
    // 返回取消注册函数
    return () => {
      this.messageCallbacks.delete(callback)
    }
  }
  
  /**
   * 注册会话更新回调
   */
  onConversationUpdate(callback: ConversationUpdateCallback) {
    this.conversationCallbacks.add(callback)
    
    return () => {
      this.conversationCallbacks.delete(callback)
    }
  }
  
  /**
   * 注册未读数更新回调
   */
  onUnreadCountUpdate(callback: UnreadCountCallback) {
    this.unreadCountCallbacks.add(callback)
    
    return () => {
      this.unreadCountCallbacks.delete(callback)
    }
  }
  
  /**
   * 是否已连接
   */
  isConnected() {
    return this.connected
  }
}

// 导出单例
export const websocketManager = new WebSocketManager()
