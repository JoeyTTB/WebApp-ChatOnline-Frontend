/**
 * 通知管理工具
 */

// 标题闪烁
let titleTimer: number | null = null
let originalTitle = ''
let isFlashing = false

/**
 * 开始标题闪烁
 */
export const startTitleFlash = (message: string = '您有新消息') => {
  if (isFlashing) return
  
  isFlashing = true
  originalTitle = document.title
  let showMessage = true
  
  titleTimer = window.setInterval(() => {
    document.title = showMessage ? `【${message}】` : originalTitle
    showMessage = !showMessage
  }, 1000)
}

/**
 * 停止标题闪烁
 */
export const stopTitleFlash = () => {
  if (titleTimer) {
    clearInterval(titleTimer)
    titleTimer = null
  }
  
  if (originalTitle) {
    document.title = originalTitle
  }
  
  isFlashing = false
}

/**
 * 更新浏览器标题未读数
 */
export const updateTitleUnreadCount = (count: number) => {
  const baseTitle = '聊天应用'
  
  if (count > 0) {
    document.title = `(${count}) ${baseTitle}`
  } else {
    document.title = baseTitle
  }
}

// 消息提示音
let audioContext: AudioContext | null = null
let notificationSound: HTMLAudioElement | null = null

/**
 * 初始化提示音
 */
export const initNotificationSound = () => {
  // 创建音频元素
  notificationSound = new Audio()
  
  // 使用简单的提示音（可以替换为实际的音频文件）
  // 这里使用 data URL 创建一个简单的提示音
  const audioData = 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIGGS57OmfTgwOUKXh8LZjHAU5kdXzzHksBSh+zPLaizsKFFux6OyrWBUIR6Hf8r1sIAUsgs/y2Yk1CBhju+zqoE4LDlCl4fC2YxwFOZHV88x5LAUofszy2os7ChRbsejsq1gVCEeh3/K9bCAFLILP8tmJNQgYY7vs6qBOCw5QpeHwtmMcBTmR1fPMeSwFKH7M8tqLOwoUW7Ho7KtYFQhHod/yvWwgBSyCz/LZiTUIGGO77OqgTgsOUKXh8LZjHAU5kdXzzHksBSh+zPLaizsKFFux6OyrWBUIR6Hf8r1sIAUsgs/y2Yk1CBhju+zqoE4LDlCl4fC2YxwFOZHV88x5LAUofszy2os7ChRbsejsq1gVCEeh3/K9bCAFLILP8tmJNQgYY7vs6qBOCw5QpeHwtmMcBTmR1fPMeSwFKH7M8tqLOwoUW7Ho7KtYFQhHod/yvWwgBSyCz/LZiTUIGGO77OqgTgsOUKXh8LZjHAU5kdXzzHksBSh+zPLaizsKFFux6OyrWBUIR6Hf8r1sIAUsgs/y2Yk1CBhju+zqoE4LDlCl4fC2YxwFOZHV88x5LAUofszy2os7ChRbsejsq1gVCEeh3/K9bCAFLILP8tmJNQgYY7vs6qBOCw5QpeHwtmMcBTmR1fPMeSwFKH7M8tqLOwoUW7Ho7KtYFQhHod/yvWwgBSyCz/LZiTUIGGO77OqgTgsOUKXh8LZjHAU5kdXzzHksBSh+zPLaizsKFFux6OyrWBUIR6Hf8r1sIAUsgs/y2Yk1CBhju+zqoE4LDlCl4fC2YxwFOZHV88x5LAUofszy2os7ChRbsejsq1gVCEeh3/K9bCAFLILP8tmJNQgYY7vs6qBOCw5QpeHwtmMcBTmR1fPMeSwFKH7M8tqLOwo='
  
  notificationSound.src = audioData
  notificationSound.volume = 0.5
}

/**
 * 播放提示音
 */
export const playNotificationSound = () => {
  if (!notificationSound) {
    initNotificationSound()
  }
  
  try {
    notificationSound?.play().catch(err => {
      console.warn('播放提示音失败:', err)
    })
  } catch (error) {
    console.warn('播放提示音失败:', error)
  }
}

/**
 * 设置提示音音量
 */
export const setNotificationVolume = (volume: number) => {
  if (notificationSound) {
    notificationSound.volume = Math.max(0, Math.min(1, volume))
  }
}

// 桌面通知
/**
 * 请求桌面通知权限
 */
export const requestNotificationPermission = async (): Promise<boolean> => {
  if (!('Notification' in window)) {
    console.warn('浏览器不支持桌面通知')
    return false
  }
  
  if (Notification.permission === 'granted') {
    return true
  }
  
  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission()
    return permission === 'granted'
  }
  
  return false
}

/**
 * 显示桌面通知
 */
export const showDesktopNotification = (title: string, options?: NotificationOptions) => {
  if (!('Notification' in window)) {
    return
  }
  
  if (Notification.permission === 'granted') {
    const notification = new Notification(title, {
      icon: '/logo.png',
      badge: '/logo.png',
      ...options
    })
    
    // 3秒后自动关闭
    setTimeout(() => {
      notification.close()
    }, 3000)
    
    return notification
  }
}

/**
 * 显示消息通知
 */
export interface MessageNotificationOptions {
  senderName: string
  content: string
  avatar?: string
  onClick?: () => void
}

export const showMessageNotification = (options: MessageNotificationOptions) => {
  const { senderName, content, avatar, onClick } = options
  
  // 显示桌面通知
  const notification = showDesktopNotification(`${senderName} 发来新消息`, {
    body: content,
    icon: avatar || '/logo.png',
    tag: `message-${Date.now()}`,
    requireInteraction: false
  })
  
  if (notification && onClick) {
    notification.onclick = () => {
      onClick()
      notification.close()
      window.focus()
    }
  }
}

// 通知设置
interface NotificationSettings {
  sound: boolean
  desktop: boolean
  titleFlash: boolean
  volume: number
}

const SETTINGS_KEY = 'notification_settings'

/**
 * 获取通知设置
 */
export const getNotificationSettings = (): NotificationSettings => {
  try {
    const stored = localStorage.getItem(SETTINGS_KEY)
    if (stored) {
      return JSON.parse(stored)
    }
  } catch (error) {
    console.error('读取通知设置失败:', error)
  }
  
  // 默认设置
  return {
    sound: true,
    desktop: true,
    titleFlash: true,
    volume: 0.5
  }
}

/**
 * 保存通知设置
 */
export const saveNotificationSettings = (settings: NotificationSettings) => {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
    
    // 更新音量
    setNotificationVolume(settings.volume)
  } catch (error) {
    console.error('保存通知设置失败:', error)
  }
}

/**
 * 处理新消息通知
 */
export const handleNewMessageNotification = (options: MessageNotificationOptions) => {
  const settings = getNotificationSettings()
  
  // 播放提示音
  if (settings.sound) {
    playNotificationSound()
  }
  
  // 标题闪烁
  if (settings.titleFlash && document.hidden) {
    startTitleFlash('新消息')
  }
  
  // 桌面通知
  if (settings.desktop && document.hidden) {
    showMessageNotification(options)
  }
}

// 页面可见性变化时停止标题闪烁
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    stopTitleFlash()
  }
})

// 窗口获得焦点时停止标题闪烁
window.addEventListener('focus', () => {
  stopTitleFlash()
})
