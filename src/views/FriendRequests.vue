<template>
  <div class="friend-requests-container">
    <el-card class="requests-card">
      <template #header>
        <div class="card-header">
          <el-button :icon="ArrowLeft" @click="goBack" text>返回</el-button>
          <span>好友申请</span>
          <el-badge :value="pendingCount" :hidden="pendingCount === 0" class="badge">
          </el-badge>
        </div>
      </template>

      <!-- Tabs切换 -->
      <el-tabs v-model="activeTab" @tab-change="handleTabChange">
        <!-- 收到的申请 -->
        <el-tab-pane label="收到的申请" name="received">
          <template #label>
            <span>收到的申请</span>
            <el-badge
              v-if="pendingCount > 0"
              :value="pendingCount"
              class="tab-badge"
            />
          </template>

          <!-- 加载状态 -->
          <div v-if="loading" class="loading-container">
            <el-icon class="is-loading"><Loading /></el-icon>
            <span>加载中...</span>
          </div>

          <!-- 好友申请列表 -->
          <div v-else-if="receivedRequests.length > 0" class="requests-list">
            <div
              v-for="request in receivedRequests"
              :key="request.id"
              class="request-item"
            >
              <el-avatar :size="60" :src="request.fromAvatar">
                {{ request.fromNickname?.charAt(0) }}
              </el-avatar>
              
              <div class="request-info">
                <div class="user-info">
                  <span class="nickname">{{ request.fromNickname }}</span>
                  <span class="username">@{{ request.fromUsername }}</span>
                </div>
                <div v-if="request.message" class="message">
                  {{ request.message }}
                </div>
                <div class="time">
                  {{ formatTime(request.createTime) }}
                </div>
              </div>

              <div class="actions">
                <el-button
                  type="primary"
                  size="default"
                  @click="handleAccept(request.id)"
                  :loading="processingId === request.id"
                >
                  接受
                </el-button>
                <el-button
                  size="default"
                  @click="handleReject(request.id)"
                  :loading="processingId === request.id"
                >
                  拒绝
                </el-button>
              </div>
            </div>
          </div>

          <!-- 空状态 -->
          <el-empty
            v-else
            description="暂无收到的好友申请"
            :image-size="120"
          />
        </el-tab-pane>

        <!-- 发出的申请 -->
        <el-tab-pane label="发出的申请" name="sent">
          <!-- 加载状态 -->
          <div v-if="loading" class="loading-container">
            <el-icon class="is-loading"><Loading /></el-icon>
            <span>加载中...</span>
          </div>

          <!-- 发出的申请列表 -->
          <div v-else-if="sentRequests.length > 0" class="requests-list">
            <div
              v-for="request in sentRequests"
              :key="request.id"
              class="request-item"
            >
              <el-avatar :size="60" :src="request.fromAvatar">
                {{ request.fromNickname?.charAt(0) }}
              </el-avatar>
              
              <div class="request-info">
                <div class="user-info">
                  <span class="nickname">{{ request.fromNickname }}</span>
                  <span class="username">@{{ request.fromUsername }}</span>
                </div>
                <div v-if="request.message" class="message">
                  {{ request.message }}
                </div>
                <div class="time">
                  {{ formatTime(request.createTime) }}
                </div>
              </div>

              <div class="status">
                <el-tag
                  :type="getStatusType(request.status)"
                  size="large"
                >
                  {{ getStatusText(request.status) }}
                </el-tag>
              </div>
            </div>
          </div>

          <!-- 空状态 -->
          <el-empty
            v-else
            description="暂无发出的好友申请"
            :image-size="120"
          />
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft, Loading } from '@element-plus/icons-vue'
import { getFriendRequests, getSentFriendRequests, handleFriendRequest, type FriendRequestResponse } from '@/api/friend'

const router = useRouter()

// 数据
const loading = ref(false)
const activeTab = ref('received')
const receivedRequests = ref<FriendRequestResponse[]>([])
const sentRequests = ref<FriendRequestResponse[]>([])
const processingId = ref<number | null>(null)

// 待处理申请数量
const pendingCount = computed(() => receivedRequests.value.length)

// 返回上一页
const goBack = () => {
  router.back()
}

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
  } else if (diff < 7 * day) {
    return `${Math.floor(diff / day)}天前`
  } else {
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    })
  }
}

// 加载收到的好友申请列表
const loadReceivedRequests = async () => {
  loading.value = true
  try {
    const data = await getFriendRequests()
    receivedRequests.value = data
  } catch (error) {
    console.error('加载好友申请失败:', error)
    ElMessage.error('加载好友申请失败')
  } finally {
    loading.value = false
  }
}

// 加载发出的好友申请列表
const loadSentRequests = async () => {
  loading.value = true
  try {
    const data = await getSentFriendRequests()
    sentRequests.value = data
  } catch (error) {
    console.error('加载发出的申请失败:', error)
    ElMessage.error('加载发出的申请失败')
  } finally {
    loading.value = false
  }
}

// Tab切换处理
const handleTabChange = (tabName: string) => {
  if (tabName === 'received') {
    loadReceivedRequests()
  } else if (tabName === 'sent') {
    loadSentRequests()
  }
}

// 接受好友申请
const handleAccept = async (requestId: number) => {
  processingId.value = requestId
  try {
    await handleFriendRequest({
      requestId,
      action: 'accept'
    })
    ElMessage.success('已接受好友申请')
    // 从列表中移除
    receivedRequests.value = receivedRequests.value.filter(r => r.id !== requestId)
  } catch (error) {
    console.error('接受申请失败:', error)
    ElMessage.error('接受申请失败')
  } finally {
    processingId.value = null
  }
}

// 拒绝好友申请
const handleReject = async (requestId: number) => {
  processingId.value = requestId
  try {
    await handleFriendRequest({
      requestId,
      action: 'reject'
    })
    ElMessage.success('已拒绝好友申请')
    // 从列表中移除
    receivedRequests.value = receivedRequests.value.filter(r => r.id !== requestId)
  } catch (error) {
    console.error('拒绝申请失败:', error)
    ElMessage.error('拒绝申请失败')
  } finally {
    processingId.value = null
  }
}

// 获取状态类型
const getStatusType = (status: string) => {
  switch (status) {
    case 'accepted':
      return 'success'
    case 'rejected':
      return 'danger'
    case 'pending':
      return 'warning'
    default:
      return 'info'
  }
}

// 获取状态文本
const getStatusText = (status: string) => {
  switch (status) {
    case 'accepted':
      return '已接受'
    case 'rejected':
      return '已拒绝'
    case 'pending':
      return '待处理'
    default:
      return '未知'
  }
}

// 页面加载时获取申请列表
onMounted(() => {
  loadReceivedRequests()
})
</script>

<style scoped>
.friend-requests-container {
  padding: 20px;
  max-width: 900px;
  margin: 0 auto;
}

.requests-card {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 18px;
  font-weight: bold;
}

.badge {
  margin-left: auto;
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

.requests-list {
  padding: 10px 0;
}

.request-item {
  display: flex;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #ebeef5;
  transition: background-color 0.3s;
}

.request-item:hover {
  background-color: #f5f7fa;
}

.request-item:last-child {
  border-bottom: none;
}

.request-info {
  flex: 1;
  margin-left: 15px;
  min-width: 0;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.nickname {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
}

.username {
  font-size: 14px;
  color: #909399;
}

.message {
  font-size: 14px;
  color: #606266;
  margin-bottom: 6px;
  word-break: break-word;
}

.time {
  font-size: 12px;
  color: #909399;
}

.actions {
  display: flex;
  gap: 10px;
  margin-left: 15px;
}

.status {
  margin-left: 15px;
}

.tab-badge {
  margin-left: 5px;
}

@media (max-width: 768px) {
  .request-item {
    flex-direction: column;
    align-items: flex-start;
  }

  .request-info {
    margin-left: 0;
    margin-top: 10px;
    width: 100%;
  }

  .actions {
    margin-left: 0;
    margin-top: 15px;
    width: 100%;
  }

  .actions .el-button {
    flex: 1;
  }
}
</style>
