<template>
  <div class="friend-detail-container">
    <el-card class="detail-card">
      <template #header>
        <div class="card-header">
          <el-button :icon="ArrowLeft" @click="goBack" text>返回</el-button>
          <span>好友资料</span>
        </div>
      </template>

      <!-- 加载状态 -->
      <div v-if="loading" class="loading-container">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span>加载中...</span>
      </div>

      <!-- 好友详情 -->
      <div v-else-if="friendDetail" class="detail-content">
        <!-- 头像和基本信息 -->
        <div class="profile-section">
          <el-avatar :size="120" :src="friendDetail.avatar">
            {{ friendDetail.nickname?.charAt(0) }}
          </el-avatar>
          
          <div class="basic-info">
            <div class="name-row">
              <h2 class="nickname">{{ friendDetail.remark || friendDetail.nickname }}</h2>
              <el-tag v-if="friendDetail.remark" type="info" size="small">
                备注名
              </el-tag>
            </div>
            <div v-if="friendDetail.remark" class="real-name">
              真实昵称：{{ friendDetail.nickname }}
            </div>
            <div class="username">用户名：@{{ friendDetail.username }}</div>
          </div>
        </div>

        <!-- 个性签名 -->
        <el-divider />
        <div class="info-section">
          <div class="section-title">
            <el-icon><Document /></el-icon>
            <span>个性签名</span>
          </div>
          <div class="section-content">
            {{ friendDetail.signature || '这个人很懒，什么都没留下' }}
          </div>
        </div>

        <!-- 详细信息 -->
        <el-divider />
        <div class="info-section">
          <div class="section-title">
            <el-icon><User /></el-icon>
            <span>详细信息</span>
          </div>
          <div class="info-list">
            <div class="info-item">
              <span class="label">性别：</span>
              <span class="value">{{ getGenderText(friendDetail.gender) }}</span>
            </div>
            <div class="info-item">
              <span class="label">生日：</span>
              <span class="value">{{ friendDetail.birthday || '未设置' }}</span>
            </div>
            <div class="info-item">
              <span class="label">地区：</span>
              <span class="value">{{ friendDetail.region || '未设置' }}</span>
            </div>
            <div class="info-item">
              <span class="label">成为好友：</span>
              <span class="value">{{ formatDate(friendDetail.createTime) }}</span>
            </div>
          </div>
        </div>

        <!-- 操作按钮 -->
        <el-divider />
        <div class="actions-section">
          <el-button
            type="primary"
            size="large"
            :icon="ChatDotRound"
            @click="startChat"
          >
            发送消息
          </el-button>
          <el-button
            size="large"
            :icon="Edit"
            @click="showRemarkDialog"
          >
            设置备注
          </el-button>
          <el-button
            type="danger"
            size="large"
            :icon="Delete"
            @click="handleDeleteFriend"
          >
            删除好友
          </el-button>
        </div>
      </div>

      <!-- 错误状态 -->
      <el-empty
        v-else
        description="加载失败或好友不存在"
        :image-size="120"
      >
        <el-button type="primary" @click="goBack">返回好友列表</el-button>
      </el-empty>
    </el-card>

    <!-- 设置备注对话框 -->
    <el-dialog
      v-model="remarkDialogVisible"
      title="设置备注"
      width="400px"
    >
      <el-form :model="remarkForm" label-width="80px">
        <el-form-item label="好友昵称">
          <el-input :value="friendDetail?.nickname" disabled />
        </el-form-item>
        <el-form-item label="备注名">
          <el-input
            v-model="remarkForm.remark"
            placeholder="请输入备注名"
            maxlength="20"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="remarkDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleUpdateRemark" :loading="updating">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  ArrowLeft,
  Loading,
  ChatDotRound,
  Edit,
  Delete,
  Document,
  User
} from '@element-plus/icons-vue'
import {
  getFriendList,
  updateFriendRemark,
  deleteFriend,
  type FriendResponse
} from '@/api/friend'
import { createConversation } from '@/api/conversation'

const router = useRouter()
const route = useRoute()

// 数据
const loading = ref(false)
const updating = ref(false)
const friendDetail = ref<FriendResponse | null>(null)
const remarkDialogVisible = ref(false)
const remarkForm = ref({
  remark: ''
})

// 返回上一页
const goBack = () => {
  router.back()
}

// 获取性别文本
const getGenderText = (gender?: string) => {
  switch (gender) {
    case 'male':
      return '男'
    case 'female':
      return '女'
    default:
      return '未设置'
  }
}

// 格式化日期
const formatDate = (dateStr?: string) => {
  if (!dateStr) return '未知'
  
  const date = new Date(dateStr)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const days = Math.floor(diff / (24 * 60 * 60 * 1000))
  
  if (days < 1) {
    return '今天'
  } else if (days < 7) {
    return `${days}天前`
  } else if (days < 30) {
    return `${Math.floor(days / 7)}周前`
  } else if (days < 365) {
    return `${Math.floor(days / 30)}个月前`
  } else {
    return `${Math.floor(days / 365)}年前`
  }
}

// 加载好友详情
const loadFriendDetail = async () => {
  const friendId = route.params.id
  if (!friendId) {
    ElMessage.error('好友ID不存在')
    router.push('/friends')
    return
  }

  loading.value = true
  try {
    // 获取好友列表，然后找到对应的好友
    const friends = await getFriendList()
    const friend = friends.find(f => f.friendId.toString() === friendId.toString())
    
    if (friend) {
      friendDetail.value = friend
    } else {
      ElMessage.error('好友不存在')
      setTimeout(() => {
        router.push('/friends')
      }, 1500)
    }
  } catch (error) {
    console.error('加载好友详情失败:', error)
    ElMessage.error('加载好友详情失败')
  } finally {
    loading.value = false
  }
}

// 开始聊天
const startChat = async () => {
  if (!friendDetail.value) return
  
  try {
    // 创建或获取会话
    await createConversation('single', friendDetail.value.friendId)
    
    // 跳转到首页（会话列表会自动刷新）
    router.push('/')
    
    ElMessage.success(`开始与 ${friendDetail.value.remark || friendDetail.value.nickname} 聊天`)
  } catch (error) {
    console.error('创建会话失败:', error)
    ElMessage.error('创建会话失败')
  }
}

// 显示备注对话框
const showRemarkDialog = () => {
  if (!friendDetail.value) return
  
  remarkForm.value.remark = friendDetail.value.remark || ''
  remarkDialogVisible.value = true
}

// 更新好友备注
const handleUpdateRemark = async () => {
  if (!friendDetail.value) return
  
  updating.value = true
  try {
    await updateFriendRemark(
      friendDetail.value.friendId,
      remarkForm.value.remark
    )
    ElMessage.success('备注更新成功')
    
    // 更新本地数据
    friendDetail.value.remark = remarkForm.value.remark
    
    remarkDialogVisible.value = false
  } catch (error) {
    console.error('更新备注失败:', error)
    ElMessage.error('更新备注失败')
  } finally {
    updating.value = false
  }
}

// 删除好友
const handleDeleteFriend = async () => {
  if (!friendDetail.value) return
  
  try {
    await ElMessageBox.confirm(
      `确定要删除好友 ${friendDetail.value.remark || friendDetail.value.nickname} 吗？`,
      '删除好友',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await deleteFriend(friendDetail.value.friendId)
    ElMessage.success('删除好友成功')
    
    // 返回好友列表
    setTimeout(() => {
      router.push('/friends')
    }, 1000)
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除好友失败:', error)
      ElMessage.error('删除好友失败')
    }
  }
}

// 页面加载时获取好友详情
onMounted(() => {
  loadFriendDetail()
})
</script>

<style scoped>
.friend-detail-container {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
}

.detail-card {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 18px;
  font-weight: bold;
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

.detail-content {
  padding: 20px;
}

.profile-section {
  display: flex;
  align-items: center;
  gap: 30px;
  padding: 20px 0;
}

.basic-info {
  flex: 1;
}

.name-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.nickname {
  margin: 0;
  font-size: 28px;
  font-weight: 600;
  color: #303133;
}

.real-name {
  font-size: 16px;
  color: #606266;
  margin-bottom: 8px;
}

.username {
  font-size: 15px;
  color: #909399;
}

.info-section {
  padding: 20px 0;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 16px;
}

.section-title .el-icon {
  font-size: 18px;
  color: #409eff;
}

.section-content {
  font-size: 15px;
  color: #606266;
  line-height: 1.6;
  padding: 12px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.info-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.info-item {
  display: flex;
  align-items: center;
  font-size: 15px;
  padding: 8px 0;
}

.info-item .label {
  color: #909399;
  min-width: 100px;
}

.info-item .value {
  color: #606266;
  font-weight: 500;
}

.actions-section {
  display: flex;
  gap: 12px;
  padding: 20px 0;
}

.actions-section .el-button {
  flex: 1;
}

@media (max-width: 768px) {
  .profile-section {
    flex-direction: column;
    text-align: center;
  }

  .actions-section {
    flex-direction: column;
  }

  .actions-section .el-button {
    width: 100%;
  }
}
</style>
