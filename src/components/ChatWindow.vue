<template>
  <div class="chat-window">
    <!-- 聊天头部 -->
    <div class="chat-header">
      <el-avatar :size="40" :src="conversation?.targetAvatar">
        {{ conversation?.targetName?.charAt(0) }}
      </el-avatar>
      <div class="header-info">
        <div class="name">{{ conversation?.targetName }}</div>
        <div v-if="isGroupChat" class="group-info">
          <el-icon><User /></el-icon>
          <span>{{ groupMembers.length }} 人</span>
        </div>
      </div>
      <div class="header-actions">
        <el-button
          v-if="isGroupChat"
          :icon="showMemberSidebar ? 'Close' : 'User'"
          text
          @click="showMemberSidebar = !showMemberSidebar"
        >
          {{ showMemberSidebar ? '隐藏' : '成员' }}
        </el-button>
      </div>
    </div>

    <!-- 主内容区 -->
    <div class="chat-main">
      <!-- 消息列表 -->
      <div class="message-list" ref="messageListRef" @scroll="handleScroll">
      <!-- 加载更多提示 -->
      <div v-if="loadingMore" class="loading-more">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span>加载更多...</span>
      </div>

      <div v-if="loading" class="loading-container">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span>加载中...</span>
      </div>

      <div v-else-if="messages.length > 0" class="messages">
        <template v-for="(message, index) in messages" :key="message.id">
          <!-- 时间分组 -->
          <div v-if="shouldShowTime(message, index)" class="time-divider">
            {{ formatDate(message.createTime) }}
          </div>

          <!-- 消息项 -->
          <div
            class="message-item"
            :class="{ 'is-mine': message.fromUserId === currentUserId }"
          >
            <el-avatar :size="40" :src="message.fromAvatar">
              {{ message.fromNickname?.charAt(0) }}
            </el-avatar>
            
            <div class="message-content">
              <div class="message-info">
                <span class="nickname">{{ message.fromNickname }}</span>
                <span class="time">{{ formatTime(message.createTime) }}</span>
              </div>
              
              <!-- 文本消息 -->
              <div v-if="message.contentType === 'text'" class="message-bubble">
                <span v-html="renderMessageContent(message)"></span>
              </div>
              
              <!-- 图片消息 -->
              <div v-else-if="message.contentType === 'image'" class="message-bubble image-bubble">
                <el-image
                  :src="message.content"
                  :preview-src-list="[message.content]"
                  fit="cover"
                  class="message-image"
                />
              </div>
            </div>
          </div>
        </template>
      </div>

      <el-empty v-else description="暂无消息" :image-size="100" />
      </div>

      <!-- 群成员侧边栏 -->
      <transition name="slide">
        <div v-if="isGroupChat && showMemberSidebar" class="member-sidebar">
          <div class="sidebar-header">
            <span>群成员 ({{ groupMembers.length }})</span>
          </div>
          <div class="member-list">
            <div
              v-for="member in groupMembers"
              :key="member.userId"
              class="member-item"
              @click="handleMentionMember(member)"
            >
              <el-avatar :size="36" :src="member.avatar">
                {{ member.nickname?.charAt(0) }}
              </el-avatar>
              <div class="member-info">
                <div class="member-name">{{ member.nickname }}</div>
                <el-tag v-if="member.role === 'owner'" size="small" type="danger">群主</el-tag>
                <el-tag v-else-if="member.role === 'admin'" size="small" type="warning">管理员</el-tag>
              </div>
            </div>
          </div>
        </div>
      </transition>
    </div>

    <!-- 输入区域 -->
    <div class="input-area">
      <div class="input-toolbar">
        <el-upload
          :action="uploadUrl"
          :headers="uploadHeaders"
          :show-file-list="false"
          :before-upload="beforeUpload"
          :on-success="handleUploadSuccess"
          :on-error="handleUploadError"
        >
          <el-button :icon="Picture" text>图片</el-button>
        </el-upload>
        
        <!-- 表情选择器 -->
        <el-popover
          :visible="showEmojiPicker"
          placement="top-start"
          :width="360"
          trigger="click"
          @update:visible="showEmojiPicker = $event"
        >
          <template #reference>
            <el-button text>😀 表情</el-button>
          </template>
          <EmojiPicker @select="handleEmojiSelect" />
        </el-popover>
      </div>
      <div class="input-wrapper">
        <el-input
          ref="inputRef"
          v-model="inputMessage"
          type="textarea"
          :rows="3"
          :placeholder="isGroupChat ? '输入消息... (@提醒成员, Enter发送, Shift+Enter换行)' : '输入消息... (Enter发送, Shift+Enter换行)'"
          @keydown="handleKeyDown"
          @input="handleInput"
        />
        <!-- @提醒选择器 -->
        <div v-if="showMentionPicker" class="mention-picker">
          <div class="mention-header">选择要@的成员</div>
          <div class="mention-list">
            <div
              v-for="member in filteredMembers"
              :key="member.userId"
              class="mention-item"
              @click="selectMention(member)"
            >
              <el-avatar :size="24" :src="member.avatar">
                {{ member.nickname?.charAt(0) }}
              </el-avatar>
              <span>{{ member.nickname }}</span>
            </div>
          </div>
          <div v-if="filteredMembers.length === 0" class="mention-empty">
            没有找到成员
          </div>
        </div>
      </div>
      <div class="input-actions">
        <span class="input-tip">Enter发送, Shift+Enter换行</span>
        <el-button type="primary" @click="handleSend" :loading="sending">
          发送
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Loading, Picture, User } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import type { ConversationResponse } from '@/api/conversation'
import {
  getHistoryMessages,
  sendMessage,
  markMessagesAsRead,
  type MessageResponse
} from '@/api/message'
import { getGroupMembers, type GroupMemberResponse } from '@/api/group'
import EmojiPicker from './EmojiPicker.vue'

const props = defineProps<{
  conversation: ConversationResponse | null
}>()

const userStore = useUserStore()
const currentUserId = userStore.userInfo?.id

// 数据
const loading = ref(false)
const sending = ref(false)
const loadingMore = ref(false)
const messages = ref<MessageResponse[]>([])
const inputMessage = ref('')
const messageListRef = ref<HTMLElement>()
const inputRef = ref()
const currentPage = ref(1)
const hasMore = ref(true)
const showEmojiPicker = ref(false)

// 群聊相关
const isGroupChat = computed(() => props.conversation?.type === 'group')
const showMemberSidebar = ref(false)
const groupMembers = ref<GroupMemberResponse[]>([])
const showMentionPicker = ref(false)
const mentionSearchText = ref('')
const mentionStartPos = ref(0)
const mentionedUsers = ref<Array<{ id: number; nickname: string }>>([])

// 过滤的成员列表（用于@提醒）
const filteredMembers = computed(() => {
  if (!mentionSearchText.value) {
    return groupMembers.value
  }
  return groupMembers.value.filter(member =>
    member.nickname.toLowerCase().includes(mentionSearchText.value.toLowerCase())
  )
})

// 上传配置
const uploadUrl = computed(() => 'http://localhost:8080/api/upload/image')
const uploadHeaders = computed(() => ({
  'Authorization': `Bearer ${localStorage.getItem('token')}`
}))

// 格式化时间
const formatTime = (time: string) => {
  const date = new Date(time)
  return date.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 格式化日期
const formatDate = (time: string) => {
  const date = new Date(time)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const day = 24 * 60 * 60 * 1000
  
  if (diff < day && date.getDate() === now.getDate()) {
    return '今天'
  } else if (diff < 2 * day && date.getDate() === now.getDate() - 1) {
    return '昨天'
  } else if (diff < 7 * day) {
    const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
    return weekdays[date.getDay()]
  } else {
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    })
  }
}

// 判断是否显示时间分隔
const shouldShowTime = (message: MessageResponse, index: number) => {
  if (index === 0) return true
  
  const prevMessage = messages.value[index - 1]
  const prevTime = new Date(prevMessage.createTime).getTime()
  const currTime = new Date(message.createTime).getTime()
  
  // 超过5分钟显示时间
  return currTime - prevTime > 5 * 60 * 1000
}

// 加载历史消息
const loadMessages = async (isLoadMore = false) => {
  if (!props.conversation) return
  
  if (isLoadMore) {
    // handleScroll 已经设置了 loadingMore，这里不需要再检查
  } else {
    loading.value = true
    currentPage.value = 1
    // 不在这里设置 hasMore，等数据返回后根据实际情况设置
  }
  
  try {
    const data = await getHistoryMessages(props.conversation.id, currentPage.value, 20)
    
    if (isLoadMore) {
      // 加载更多：添加到列表开头
      if (data.length === 0) {
        // 没有更多数据了
        hasMore.value = false
        currentPage.value-- // 回退页码
      } else if (data.length < 20) {
        // 最后一页数据
        hasMore.value = false
        messages.value = [...data, ...messages.value]
      } else {
        // 还有更多数据
        messages.value = [...data, ...messages.value]
      }
    } else {
      // 首次加载
      messages.value = data
      // 根据数据量设置 hasMore
      if (data.length < 20) {
        hasMore.value = false
      } else {
        hasMore.value = true  // 数据正好20条，可能还有更多
      }
      
      // 标记为已读
      await markMessagesAsRead(props.conversation.id)
      
      // 滚动到底部
      await nextTick()
      // 延迟滚动，确保 DOM 更新完成且状态已同步
      setTimeout(() => {
        scrollToBottom()
      }, 50)
    }
  } catch (error) {
    console.error('加载消息失败:', error)
    ElMessage.error('加载消息失败')
    // 加载失败时回退页码
    if (isLoadMore) {
      currentPage.value--
    }
  } finally {
    loading.value = false
    loadingMore.value = false
  }
}

// 滚动事件处理
const handleScroll = () => {
  if (!messageListRef.value) return
  
  // 滚动到顶部时加载更多
  // 注意：scrollTop < 100 表示接近顶部，但要确保不是刚加载完就触发
  if (messageListRef.value.scrollTop < 100 && 
      messageListRef.value.scrollTop > 0 &&  // 确保不是初始状态
      hasMore.value && 
      !loadingMore.value &&
      !loading.value) {  // 确保不是首次加载中
    const oldScrollHeight = messageListRef.value.scrollHeight
    loadingMore.value = true
    currentPage.value++
    
    loadMessages(true).then(() => {
      // 保持滚动位置
      nextTick(() => {
        if (messageListRef.value) {
          const newScrollHeight = messageListRef.value.scrollHeight
          messageListRef.value.scrollTop = newScrollHeight - oldScrollHeight
        }
      })
    }).catch(() => {
      // 错误已在 loadMessages 中处理
    })
  }
}

// 键盘事件处理
const handleKeyDown = (event: KeyboardEvent) => {
  // Enter发送，Shift+Enter换行
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault()
    handleSend()
  }
}

// 发送消息
const handleSend = async () => {
  if (!inputMessage.value.trim()) {
    return
  }
  
  if (!props.conversation) {
    ElMessage.error('请先选择会话')
    return
  }
  
  sending.value = true
  try {
    // 准备消息数据
    const messageData: any = {
      chatType: props.conversation.type,
      content: inputMessage.value.trim(),
      contentType: 'text'
    }
    
    // 单聊或群聊
    if (props.conversation.type === 'single') {
      messageData.toUserId = props.conversation.targetId
    } else {
      messageData.toGroupId = props.conversation.targetId
    }
    
    // 添加@提醒的用户ID
    if (mentionedUsers.value.length > 0) {
      const mentionedIds = mentionedUsers.value.map(u => u.id)
      messageData.mentionedUserIds = JSON.stringify(mentionedIds)
    }
    
    const message = await sendMessage(messageData)
    
    // 添加到消息列表
    messages.value.push(message)
    
    // 清空输入框和@提醒列表
    inputMessage.value = ''
    mentionedUsers.value = []
    
    // 滚动到底部
    await nextTick()
    scrollToBottom()
  } catch (error) {
    console.error('发送消息失败:', error)
    ElMessage.error('发送消息失败')
  } finally {
    sending.value = false
  }
}

// 图片上传前检查
const beforeUpload = (file: File) => {
  const isImage = file.type.startsWith('image/')
  const isLt5M = file.size / 1024 / 1024 < 5
  
  if (!isImage) {
    ElMessage.error('只能上传图片文件！')
    return false
  }
  if (!isLt5M) {
    ElMessage.error('图片大小不能超过5MB！')
    return false
  }
  return true
}

// 图片上传成功
const handleUploadSuccess = async (response: any) => {
  if (!props.conversation) return
  
  try {
    const message = await sendMessage({
      chatType: props.conversation.type,
      toUserId: props.conversation.targetId,
      content: response.data.url,
      contentType: 'image'
    })
    
    messages.value.push(message)
    await nextTick()
    scrollToBottom()
    
    ElMessage.success('图片发送成功')
  } catch (error) {
    console.error('发送图片失败:', error)
    ElMessage.error('发送图片失败')
  }
}

// 图片上传失败
const handleUploadError = () => {
  ElMessage.error('图片上传失败')
}

// 选择表情
const handleEmojiSelect = (emoji: string) => {
  // 插入表情到输入框
  inputMessage.value += emoji
  
  // 关闭表情选择器
  showEmojiPicker.value = false
}

// 滚动到底部
const scrollToBottom = () => {
  if (messageListRef.value) {
    messageListRef.value.scrollTop = messageListRef.value.scrollHeight
  }
}

// 接收新消息（实时推送）
const receiveNewMessage = async (message: MessageResponse) => {
  // 检查消息是否属于当前会话
  if (!props.conversation) return
  
  const isCurrentConversation = 
    (props.conversation.type === 'single' && 
     (message.fromUserId === props.conversation.targetId || 
      message.toUserId === props.conversation.targetId)) ||
    (props.conversation.type === 'group' && 
     message.toGroupId === props.conversation.targetId)
  
  if (isCurrentConversation) {
    console.log('💬 聊天窗口接收新消息:', message)
    
    // 添加消息到列表
    messages.value.push(message)
    
    // 滚动到底部
    nextTick(() => {
      scrollToBottom()
    })
    
    // 立即标记为已读（因为用户正在查看这个会话）
    try {
      await markMessagesAsRead(props.conversation.id)
      console.log('✅ 消息已标记为已读')
    } catch (error) {
      console.error('❌ 标记已读失败:', error)
    }
    
    // 返回true表示消息已处理并标记为已读
    return true
  }
  
  return false
}

// 加载群成员
const loadGroupMembers = async () => {
  if (!isGroupChat.value || !props.conversation) return
  
  try {
    const members = await getGroupMembers(props.conversation.targetId)
    groupMembers.value = members
  } catch (error) {
    console.error('加载群成员失败:', error)
  }
}

// 处理输入（检测@符号）
const handleInput = () => {
  if (!isGroupChat.value) return
  
  nextTick(() => {
    const textarea = inputRef.value?.textarea
    if (!textarea) return
    
    const cursorPos = textarea.selectionStart || 0
    const text = inputMessage.value
    
    // 检查光标前是否有@符号
    const beforeCursor = text.substring(0, cursorPos)
    const atIndex = beforeCursor.lastIndexOf('@')
    
    if (atIndex !== -1 && atIndex === cursorPos - 1) {
      // 刚输入了@符号
      showMentionPicker.value = true
      mentionSearchText.value = ''
      mentionStartPos.value = atIndex
    } else if (showMentionPicker.value && atIndex !== -1) {
      // 正在输入@后的内容
      mentionSearchText.value = beforeCursor.substring(atIndex + 1)
    } else {
      // 关闭@选择器
      showMentionPicker.value = false
    }
  })
}

// 选择@的成员
const selectMention = (member: GroupMemberResponse) => {
  const cursorPos = inputRef.value?.textarea?.selectionStart || 0
  const text = inputMessage.value
  const beforeCursor = text.substring(0, cursorPos)
  const atIndex = beforeCursor.lastIndexOf('@')
  
  if (atIndex !== -1) {
    // 替换@和搜索文本为@用户名
    const before = text.substring(0, atIndex)
    const after = text.substring(cursorPos)
    inputMessage.value = `${before}@${member.nickname} ${after}`
    
    // 添加到已@列表
    if (!mentionedUsers.value.find(u => u.id === member.userId)) {
      mentionedUsers.value.push({
        id: member.userId,
        nickname: member.nickname
      })
    }
  }
  
  // 关闭选择器
  showMentionPicker.value = false
  mentionSearchText.value = ''
  
  // 聚焦输入框
  nextTick(() => {
    inputRef.value?.textarea?.focus()
  })
}

// 点击成员直接@
const handleMentionMember = (member: GroupMemberResponse) => {
  inputMessage.value += `@${member.nickname} `
  
  // 添加到已@列表
  if (!mentionedUsers.value.find(u => u.id === member.userId)) {
    mentionedUsers.value.push({
      id: member.userId,
      nickname: member.nickname
    })
  }
  
  // 聚焦输入框
  nextTick(() => {
    inputRef.value?.textarea?.focus()
  })
}

// 渲染消息内容（高亮@提醒）
const renderMessageContent = (message: MessageResponse) => {
  let content = message.content
  
  // 如果有@提醒，高亮显示
  if (message.mentionedUserIds) {
    try {
      const mentionedIds = JSON.parse(message.mentionedUserIds)
      
      // 查找@的用户并高亮
      groupMembers.value.forEach(member => {
        if (mentionedIds.includes(member.userId)) {
          const regex = new RegExp(`@${member.nickname}`, 'g')
          content = content.replace(
            regex,
            `<span class="mention">@${member.nickname}</span>`
          )
        }
      })
    } catch (e) {
      console.error('解析mentionedUserIds失败:', e)
    }
  }
  
  return content
}

// 暴露方法给父组件
defineExpose({
  receiveNewMessage
})

// 监听会话变化
watch(() => props.conversation, (newConv, oldConv) => {
  if (newConv) {
    // 只有在会话真正变化时才重新加载
    if (!oldConv || newConv.id !== oldConv.id) {
      messages.value = []
      showMemberSidebar.value = false
      mentionedUsers.value = []
      currentPage.value = 1
      hasMore.value = false  // 先设置为 false，等 loadMessages 根据数据量决定
      loadMessages()
      
      // 如果是群聊，加载群成员
      if (newConv.type === 'group') {
        loadGroupMembers()
      }
    }
  }
}, { immediate: true })
</script>

<style scoped>
.chat-window {
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: #f5f7fa;
}

.chat-header {
  display: flex;
  align-items: center;
  padding: 16px 20px;
  background-color: #fff;
  border-bottom: 1px solid #e4e7ed;
}

.header-info {
  margin-left: 12px;
  flex: 1;
}

.name {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
}

.group-info {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.header-actions {
  margin-left: auto;
}

.chat-main {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.message-list {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  color: #909399;
}

.loading-container .el-icon {
  font-size: 32px;
  margin-bottom: 10px;
}

.messages {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.message-item {
  display: flex;
  gap: 12px;
}

.message-item.is-mine {
  flex-direction: row-reverse;
}

.message-content {
  max-width: 60%;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.message-item.is-mine .message-content {
  align-items: flex-end;
}

.message-info {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #909399;
}

.message-item.is-mine .message-info {
  flex-direction: row-reverse;
}

.message-bubble {
  padding: 10px 14px;
  border-radius: 8px;
  background-color: #fff;
  color: #303133;
  word-wrap: break-word;
  white-space: pre-wrap;
}

.message-item.is-mine .message-bubble {
  background-color: #409eff;
  color: #fff;
}

.loading-more {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px;
  color: #909399;
  font-size: 14px;
  gap: 8px;
}

.time-divider {
  text-align: center;
  padding: 10px 0;
  color: #909399;
  font-size: 12px;
}

.image-bubble {
  padding: 4px;
  background-color: transparent !important;
}

.message-image {
  max-width: 200px;
  max-height: 200px;
  border-radius: 8px;
  cursor: pointer;
}

.input-area {
  background-color: #fff;
  border-top: 1px solid #e4e7ed;
  padding: 16px 20px;
}

.input-toolbar {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}

.input-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
}

.input-tip {
  font-size: 12px;
  color: #909399;
}

/* 群成员侧边栏 */
.member-sidebar {
  width: 240px;
  background-color: #fff;
  border-left: 1px solid #e4e7ed;
  display: flex;
  flex-direction: column;
}

.sidebar-header {
  padding: 16px;
  border-bottom: 1px solid #e4e7ed;
  font-weight: 500;
  color: #303133;
}

.member-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.member-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.member-item:hover {
  background-color: #f5f7fa;
}

.member-info {
  flex: 1;
  min-width: 0;
}

.member-name {
  font-size: 14px;
  color: #303133;
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 侧边栏滑入动画 */
.slide-enter-active,
.slide-leave-active {
  transition: transform 0.3s ease;
}

.slide-enter-from,
.slide-leave-to {
  transform: translateX(100%);
}

/* @提醒选择器 */
.input-wrapper {
  position: relative;
}

.mention-picker {
  position: absolute;
  bottom: 100%;
  left: 0;
  right: 0;
  max-height: 300px;
  background-color: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  margin-bottom: 8px;
  overflow: hidden;
  z-index: 10;
}

.mention-header {
  padding: 12px 16px;
  background-color: #f5f7fa;
  border-bottom: 1px solid #e4e7ed;
  font-size: 13px;
  color: #606266;
  font-weight: 500;
}

.mention-list {
  max-height: 240px;
  overflow-y: auto;
}

.mention-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 16px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.mention-item:hover {
  background-color: #f5f7fa;
}

.mention-item span {
  font-size: 14px;
  color: #303133;
}

.mention-empty {
  padding: 20px;
  text-align: center;
  color: #909399;
  font-size: 13px;
}

/* @提醒高亮 */
.message-bubble :deep(.mention) {
  color: #409eff;
  font-weight: 500;
  background-color: rgba(64, 158, 255, 0.1);
  padding: 2px 4px;
  border-radius: 3px;
}

.message-item.is-mine .message-bubble :deep(.mention) {
  color: #fff;
  background-color: rgba(255, 255, 255, 0.2);
}
</style>
