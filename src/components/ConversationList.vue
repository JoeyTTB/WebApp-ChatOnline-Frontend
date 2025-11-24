<template>
  <div class="conversation-list">
    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <el-icon class="is-loading"><Loading /></el-icon>
      <span>加载中...</span>
    </div>

    <!-- 会话列表 -->
    <div v-else-if="conversations.length > 0" class="list-content">
      <div
        v-for="conv in conversations"
        :key="conv.id"
        class="conversation-item"
        :class="{ active: activeConversationId === conv.id }"
        @click="selectConversation(conv)"
      >
        <el-badge :value="conv.unreadCount" :hidden="conv.unreadCount === 0">
          <el-avatar :size="50" :src="conv.targetAvatar">
            {{ conv.targetName?.charAt(0) }}
          </el-avatar>
        </el-badge>
        
        <div class="conv-info">
          <div class="top-row">
            <span class="name">{{ conv.targetName }}</span>
            <span class="time">{{ formatTime(conv.lastMessageTime) }}</span>
          </div>
          <div class="last-message">
            {{ conv.lastMessage || '暂无消息' }}
          </div>
        </div>

        <el-dropdown @command="handleCommand($event, conv)" @click.stop trigger="click">
          <el-icon class="more-icon"><More /></el-icon>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="delete" :icon="Delete">
                删除会话
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-else class="empty-container">
      <el-empty
        description="暂无会话，去找好友聊天吧"
        :image-size="120"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Loading, More, Delete } from '@element-plus/icons-vue'
import {
  getConversationList,
  deleteConversation,
  type ConversationResponse
} from '@/api/conversation'

const emit = defineEmits(['select-conversation', 'unread-count-change'])

// 数据
const loading = ref(false)
const conversations = ref<ConversationResponse[]>([])
const activeConversationId = ref<number | null>(null)

// 计算总未读数
const totalUnreadCount = computed(() => {
  return conversations.value.reduce((sum, conv) => sum + (conv.unreadCount || 0), 0)
})

// 监听未读数变化
watch(totalUnreadCount, (newCount) => {
  emit('unread-count-change', newCount)
})

// 格式化时间
const formatTime = (time: string) => {
  const date = new Date(time)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  
  const minute = 60 * 1000
  const hour = 60 * minute
  const day = 24 * hour
  
  if (diff < minute) {
    return '刚刚'
  } else if (diff < hour) {
    return `${Math.floor(diff / minute)}分钟前`
  } else if (diff < day) {
    return `${Math.floor(diff / hour)}小时前`
  } else {
    const yesterday = new Date(now)
    yesterday.setDate(yesterday.getDate() - 1)
    yesterday.setHours(0, 0, 0, 0)
    
    if (date >= yesterday) {
      return '昨天'
    } else if (diff < 7 * day) {
      const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
      return weekdays[date.getDay()]
    } else {
      return date.toLocaleDateString('zh-CN', {
        month: '2-digit',
        day: '2-digit'
      })
    }
  }
}

// 加载会话列表
const loadConversations = async () => {
  loading.value = true
  try {
    const data = await getConversationList()
    conversations.value = data
  } catch (error) {
    console.error('加载会话列表失败:', error)
    ElMessage.error('加载会话列表失败')
  } finally {
    loading.value = false
  }
}

// 选择会话
const selectConversation = (conv: ConversationResponse) => {
  activeConversationId.value = conv.id
  emit('select-conversation', conv)
  
  // 清除该会话的未读数
  const conversation = conversations.value.find(c => c.id === conv.id)
  if (conversation) {
    conversation.unreadCount = 0
  }
}

// 暴露刷新方法给父组件
defineExpose({
  loadConversations
})

// 下拉菜单命令处理
const handleCommand = async (command: string, conv: ConversationResponse) => {
  if (command === 'delete') {
    try {
      await ElMessageBox.confirm(
        `确定要删除与 ${conv.targetName} 的会话吗？`,
        '删除会话',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }
      )
      
      await deleteConversation(conv.id)
      ElMessage.success('会话删除成功')
      
      // 从列表中移除
      conversations.value = conversations.value.filter(c => c.id !== conv.id)
      
      // 如果删除的是当前选中的会话，清除选中状态
      if (activeConversationId.value === conv.id) {
        activeConversationId.value = null
        emit('select-conversation', null)
      }
    } catch (error) {
      if (error !== 'cancel') {
        console.error('删除会话失败:', error)
        ElMessage.error('删除会话失败')
      }
    }
  }
}

// 页面加载时获取会话列表
onMounted(() => {
  loadConversations()
})
</script>

<style scoped>
.conversation-list {
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: #fff;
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

.empty-container {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #fff;
}

.list-content {
  flex: 1;
  overflow-y: auto;
}

.conversation-item {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  cursor: pointer;
  transition: background-color 0.3s;
  border-bottom: 1px solid #e4e7ed;
  background-color: #fff;
  position: relative;
}

.conversation-item:hover {
  background-color: #f5f7fa;
}

.conversation-item.active {
  background-color: #ecf5ff;
}

.conv-info {
  flex: 1;
  margin-left: 12px;
  min-width: 0;
}

.top-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.name {
  font-size: 15px;
  font-weight: 500;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.time {
  font-size: 12px;
  color: #909399;
  flex-shrink: 0;
  margin-left: 8px;
}

.last-message {
  font-size: 13px;
  color: #909399;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.more-icon {
  font-size: 18px;
  color: #909399;
  margin-left: 8px;
  padding: 4px;
  cursor: pointer;
}

.more-icon:hover {
  color: #606266;
}
</style>
