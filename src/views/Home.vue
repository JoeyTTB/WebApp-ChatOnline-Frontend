<template>
  <div class="home-container">
    <el-container>
      <!-- 左侧边栏 -->
      <el-aside width="250px" class="sidebar">
        <div class="user-info" @click="goToProfile">
          <el-avatar :size="50" :src="userStore.userInfo?.avatar">
            {{ userStore.userInfo?.nickname?.charAt(0) }}
          </el-avatar>
          <div class="user-details">
            <div class="nickname">{{ userStore.userInfo?.nickname }}</div>
            <div class="username">@{{ userStore.userInfo?.username }}</div>
          </div>
          <el-icon class="arrow-icon"><ArrowRight /></el-icon>
        </div>
        
        <el-menu
          :default-active="activeMenu"
          class="sidebar-menu"
          @select="handleMenuSelect"
        >
          <el-menu-item index="chat">
            <el-icon><ChatDotRound /></el-icon>
            <span>聊天</span>
            <el-badge
              v-if="totalUnreadCount > 0"
              :value="totalUnreadCount"
              :max="99"
              class="unread-badge"
            />
          </el-menu-item>
          <el-menu-item index="friends">
            <el-icon><User /></el-icon>
            <span>好友</span>
          </el-menu-item>
          <el-menu-item index="add-friend">
            <el-icon><UserFilled /></el-icon>
            <span>添加好友</span>
          </el-menu-item>
          <el-menu-item index="friend-requests">
            <el-icon><ChatDotRound /></el-icon>
            <span>好友申请</span>
            <el-badge
              v-if="friendRequestCount > 0"
              :value="friendRequestCount"
              class="request-badge"
            />
          </el-menu-item>
          <el-menu-item index="my-groups">
            <el-icon><ChatLineRound /></el-icon>
            <span>我的群组</span>
          </el-menu-item>
          <el-menu-item index="create-group">
            <el-icon><Plus /></el-icon>
            <span>创建群组</span>
          </el-menu-item>
          <el-menu-item index="search-group">
            <el-icon><Search /></el-icon>
            <span>搜索群组</span>
          </el-menu-item>
          <el-menu-item index="profile">
            <el-icon><UserFilled /></el-icon>
            <span>个人资料</span>
          </el-menu-item>
          <el-menu-item index="settings">
            <el-icon><Setting /></el-icon>
            <span>账号设置</span>
          </el-menu-item>
        </el-menu>
        
        <div class="logout-btn">
          <el-button type="danger" plain @click="handleLogout">
            <el-icon><SwitchButton /></el-icon>
            退出登录
          </el-button>
        </div>
      </el-aside>
      
      <!-- 会话列表 -->
      <el-aside width="320px" class="conversation-aside">
        <ConversationList 
          ref="conversationListRef"
          @select-conversation="handleSelectConversation"
          @unread-count-change="updateUnreadCount"
        />
      </el-aside>
      
      <!-- 聊天窗口 -->
      <el-main class="main-content">
        <ChatWindow 
          v-if="selectedConversation" 
          ref="chatWindowRef"
          :conversation="selectedConversation" 
        />
        <el-empty v-else description="选择一个会话开始聊天" :image-size="120" />
      </el-main>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { getFriendRequests } from '@/api/friend'
import { getCurrentUserInfo } from '@/api/user'
import ConversationList from '@/components/ConversationList.vue'
import ChatWindow from '@/components/ChatWindow.vue'
import type { ConversationResponse } from '@/api/conversation'
import {
  updateTitleUnreadCount,
  requestNotificationPermission,
  initNotificationSound,
  handleNewMessageNotification
} from '@/utils/notification'
import { websocketManager } from '@/utils/websocket'
import type { MessageResponse } from '@/api/message'
import {
  ChatDotRound,
  ChatLineRound,
  User,
  UserFilled,
  Setting,
  SwitchButton,
  ArrowRight,
  Plus,
  Search
} from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()
const activeMenu = ref('chat')
const friendRequestCount = ref(0)
const selectedConversation = ref<ConversationResponse | null>(null)
const totalUnreadCount = ref(0)
const conversationListRef = ref()
const chatWindowRef = ref()

// 计算总未读数
const updateUnreadCount = (count: number) => {
  totalUnreadCount.value = count
  updateTitleUnreadCount(count)
}

// 跳转到个人资料
const goToProfile = () => {
  router.push('/profile')
}

// 加载用户信息
const loadUserInfo = async () => {
  try {
    const userInfo = await getCurrentUserInfo()
    userStore.setUserInfo(userInfo)
  } catch (error) {
    console.error('加载用户信息失败:', error)
  }
}

// 加载好友申请数量
const loadFriendRequestCount = async () => {
  try {
    const data = await getFriendRequests()
    friendRequestCount.value = data.length
  } catch (error) {
    console.error('加载好友申请数量失败:', error)
  }
}

// 菜单选择处理
const handleMenuSelect = (index: string) => {
  activeMenu.value = index
  switch (index) {
    case 'chat':
      // 聊天功能待实现
      break
    case 'friends':
      router.push('/friends')
      break
    case 'add-friend':
      router.push('/friend/add')
      break
    case 'friend-requests':
      router.push('/friend/requests')
      break
    case 'my-groups':
      router.push('/groups')
      break
    case 'create-group':
      router.push('/group/create')
      break
    case 'search-group':
      router.push('/group/search')
      break
    case 'profile':
      router.push('/profile')
      break
    case 'settings':
      router.push('/settings/account')
      break
  }
}

// 选择会话
const handleSelectConversation = (conv: ConversationResponse | null) => {
  selectedConversation.value = conv
}

// 退出登录
const handleLogout = async () => {
  try {
    await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    userStore.logout()
    router.push('/login')
  } catch {
    // 用户取消
  }
}

// 处理新消息
const handleNewMessage = async (message: MessageResponse) => {
  console.log('收到新消息:', message)
  
  // 获取发送者信息
  const senderName = message.fromNickname || message.fromUsername || '好友'
  const content = message.contentType === 'text' ? message.content : '[图片]'
  
  // 如果聊天窗口打开，先尝试实时更新消息
  let messageHandledByChat = false
  if (chatWindowRef.value) {
    messageHandledByChat = await chatWindowRef.value.receiveNewMessage(message)
  }
  
  // 只有当消息不是在当前打开的聊天窗口中时，才显示通知
  // 如果是当前聊天窗口的消息，用户已经看到了，不需要额外通知
  if (!messageHandledByChat) {
    handleNewMessageNotification({
      senderName,
      content,
      avatar: message.fromAvatar,
      onClick: () => {
        window.focus()
      }
    })
  }
  
  // 刷新会话列表（更新最后一条消息和未读数）
  if (conversationListRef.value) {
    conversationListRef.value.loadConversations()
  }
}

// 页面加载时初始化数据
onMounted(async () => {
  // 加载用户信息
  await loadUserInfo()
  
  // 加载好友申请数量
  await loadFriendRequestCount()
  
  // 请求通知权限
  await requestNotificationPermission()
  
  // 初始化提示音
  initNotificationSound()
  
  // 连接WebSocket
  if (userStore.userInfo?.id && userStore.token) {
    const userId = typeof userStore.userInfo.id === 'string' 
      ? parseInt(userStore.userInfo.id) 
      : userStore.userInfo.id
    websocketManager.connect(userId, userStore.token)
    
    // 监听新消息
    websocketManager.onMessage(handleNewMessage)
    
    console.log('WebSocket连接已初始化')
  }
})

// 页面卸载时断开WebSocket
import { onUnmounted } from 'vue'

onUnmounted(() => {
  websocketManager.disconnect()
  console.log('WebSocket已断开')
})
</script>

<style scoped lang="scss">
.home-container {
  width: 100%;
  height: 100%;
  
  .el-container {
    height: 100%;
  }
  
  .sidebar {
    display: flex;
    flex-direction: column;
    background-color: #f5f7fa;
    border-right: 1px solid #e4e7ed;
    
    .user-info {
      display: flex;
      align-items: center;
      padding: 20px;
      background-color: #fff;
      border-bottom: 1px solid #e4e7ed;
      cursor: pointer;
      transition: background-color 0.3s;
      
      &:hover {
        background-color: #f5f7fa;
      }
      
      .user-details {
        margin-left: 12px;
        flex: 1;
        
        .nickname {
          font-size: 16px;
          font-weight: 500;
          color: #303133;
          margin-bottom: 4px;
        }
        
        .username {
          font-size: 12px;
          color: #909399;
        }
      }
      
      .arrow-icon {
        color: #909399;
        font-size: 16px;
      }
    }
    
    .sidebar-menu {
      flex: 1;
      border: none;
      background-color: transparent;
      
      .request-badge {
        margin-left: 8px;
      }
    }
    
    .logout-btn {
      padding: 20px;
      border-top: 1px solid #e4e7ed;
      
      .el-button {
        width: 100%;
      }
    }
  }
  
  .conversation-aside {
    background-color: #fff;
    border-right: 1px solid #e4e7ed;
  }
  
  .main-content {
    padding: 0;
    background-color: #f5f7fa;
  }
}
</style>
