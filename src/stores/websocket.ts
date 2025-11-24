import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useWebSocketStore = defineStore('websocket', () => {
  const ws = ref<WebSocket | null>(null)
  const isConnected = ref<boolean>(false)
  const reconnectTimer = ref<number | null>(null)
  const heartbeatTimer = ref<number | null>(null)

  // 连接WebSocket
  const connect = (url: string) => {
    if (ws.value && ws.value.readyState === WebSocket.OPEN) {
      return
    }

    ws.value = new WebSocket(url)

    ws.value.onopen = () => {
      console.log('WebSocket连接成功')
      isConnected.value = true
      startHeartbeat()
    }

    ws.value.onmessage = (event) => {
      console.log('收到消息:', event.data)
      // 这里可以添加消息处理逻辑
    }

    ws.value.onerror = (error) => {
      console.error('WebSocket错误:', error)
    }

    ws.value.onclose = () => {
      console.log('WebSocket连接关闭')
      isConnected.value = false
      stopHeartbeat()
      // 尝试重连
      reconnect(url)
    }
  }

  // 发送消息
  const send = (data: any) => {
    if (ws.value && ws.value.readyState === WebSocket.OPEN) {
      ws.value.send(JSON.stringify(data))
    } else {
      console.error('WebSocket未连接')
    }
  }

  // 关闭连接
  const close = () => {
    if (reconnectTimer.value) {
      clearTimeout(reconnectTimer.value)
      reconnectTimer.value = null
    }
    stopHeartbeat()
    if (ws.value) {
      ws.value.close()
      ws.value = null
    }
    isConnected.value = false
  }

  // 重连
  const reconnect = (url: string) => {
    if (reconnectTimer.value) {
      return
    }
    reconnectTimer.value = window.setTimeout(() => {
      console.log('尝试重连WebSocket...')
      reconnectTimer.value = null
      connect(url)
    }, 3000)
  }

  // 心跳检测
  const startHeartbeat = () => {
    heartbeatTimer.value = window.setInterval(() => {
      if (ws.value && ws.value.readyState === WebSocket.OPEN) {
        ws.value.send(JSON.stringify({ type: 'ping' }))
      }
    }, 30000) // 每30秒发送一次心跳
  }

  const stopHeartbeat = () => {
    if (heartbeatTimer.value) {
      clearInterval(heartbeatTimer.value)
      heartbeatTimer.value = null
    }
  }

  return {
    ws,
    isConnected,
    connect,
    send,
    close
  }
})
