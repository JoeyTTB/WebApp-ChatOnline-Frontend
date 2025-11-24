<template>
  <div class="friend-list-container">
    <el-card class="friend-list-card">
      <template #header>
        <div class="card-header">
          <el-button :icon="ArrowLeft" @click="goBack" text>返回</el-button>
          <span>好友列表 ({{ friendCount }})</span>
        </div>
      </template>

      <!-- 搜索栏 -->
      <div class="search-bar">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索好友（昵称/用户名/备注）"
          :prefix-icon="Search"
          clearable
          @input="handleSearch"
        />
      </div>

      <!-- 加载状态 -->
      <div v-if="loading" class="loading-container">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span>加载中...</span>
      </div>

      <!-- 好友列表 -->
      <div v-else-if="filteredFriends.length > 0" class="friends-list">
        <div
          v-for="friend in filteredFriends"
          :key="friend.id"
          class="friend-item"
          @click="viewFriendDetail(friend)"
        >
          <el-avatar :size="60" :src="friend.avatar">
            {{ friend.nickname?.charAt(0) }}
          </el-avatar>
          
          <div class="friend-info">
            <div class="name-row">
              <span class="nickname">{{ friend.remark || friend.nickname }}</span>
              <span v-if="friend.remark" class="real-nickname">（{{ friend.nickname }}）</span>
            </div>
            <div class="username">@{{ friend.username }}</div>
            <div v-if="friend.signature" class="signature">
              {{ friend.signature }}
            </div>
          </div>

          <div class="actions">
            <el-button
              type="primary"
              text
              :icon="ChatDotRound"
              @click.stop="startChat(friend)"
            >
              发消息
            </el-button>
            <el-dropdown @command="handleCommand($event, friend)" @click.stop>
              <el-button text :icon="More" />
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="remark" :icon="Edit">
                    设置备注
                  </el-dropdown-item>
                  <el-dropdown-item command="delete" :icon="Delete" divided>
                    删除好友
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <el-empty
        v-else
        :description="searchKeyword ? '未找到匹配的好友' : '暂无好友'"
        :image-size="120"
      >
        <el-button v-if="!searchKeyword" type="primary" @click="goToAddFriend">
          添加好友
        </el-button>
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
          <el-input :value="selectedFriend?.nickname" disabled />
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
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  ArrowLeft,
  Search,
  Loading,
  ChatDotRound,
  More,
  Edit,
  Delete
} from '@element-plus/icons-vue'
import {
  getFriendList,
  updateFriendRemark,
  deleteFriend,
  type FriendResponse
} from '@/api/friend'
import { createConversation } from '@/api/conversation'

const router = useRouter()

// 数据
const loading = ref(false)
const updating = ref(false)
const friends = ref<FriendResponse[]>([])
const searchKeyword = ref('')
const remarkDialogVisible = ref(false)
const selectedFriend = ref<FriendResponse | null>(null)
const remarkForm = ref({
  remark: ''
})

// 好友数量
const friendCount = computed(() => friends.value.length)

// 过滤后的好友列表
const filteredFriends = computed(() => {
  if (!searchKeyword.value) {
    return friends.value
  }
  
  const keyword = searchKeyword.value.toLowerCase()
  return friends.value.filter(friend => {
    return (
      friend.nickname?.toLowerCase().includes(keyword) ||
      friend.username?.toLowerCase().includes(keyword) ||
      friend.remark?.toLowerCase().includes(keyword)
    )
  })
})

// 返回上一页
const goBack = () => {
  router.back()
}

// 搜索处理
const handleSearch = () => {
  // 搜索逻辑已在computed中处理
}

// 加载好友列表
const loadFriends = async () => {
  loading.value = true
  try {
    const data = await getFriendList()
    friends.value = data
  } catch (error) {
    console.error('加载好友列表失败:', error)
    ElMessage.error('加载好友列表失败')
  } finally {
    loading.value = false
  }
}

// 查看好友详情
const viewFriendDetail = (friend: FriendResponse) => {
  router.push(`/friend/${friend.friendId}`)
}

// 开始聊天
const startChat = async (friend: FriendResponse) => {
  try {
    // 创建或获取会话
    await createConversation('single', friend.friendId)
    
    // 跳转到首页（会话列表会自动刷新）
    router.push('/')
    
    ElMessage.success(`开始与 ${friend.remark || friend.nickname} 聊天`)
  } catch (error) {
    console.error('创建会话失败:', error)
    ElMessage.error('创建会话失败')
  }
}

// 跳转到添加好友
const goToAddFriend = () => {
  router.push('/friend/add')
}

// 下拉菜单命令处理
const handleCommand = (command: string, friend: FriendResponse) => {
  if (command === 'remark') {
    showRemarkDialog(friend)
  } else if (command === 'delete') {
    handleDeleteFriend(friend)
  }
}

// 显示备注对话框
const showRemarkDialog = (friend: FriendResponse) => {
  selectedFriend.value = friend
  remarkForm.value.remark = friend.remark || ''
  remarkDialogVisible.value = true
}

// 更新好友备注
const handleUpdateRemark = async () => {
  if (!selectedFriend.value) return
  
  updating.value = true
  try {
    await updateFriendRemark(
      selectedFriend.value.friendId,
      remarkForm.value.remark
    )
    ElMessage.success('备注更新成功')
    
    // 更新本地数据
    const friend = friends.value.find(f => f.id === selectedFriend.value?.id)
    if (friend) {
      friend.remark = remarkForm.value.remark
    }
    
    remarkDialogVisible.value = false
  } catch (error) {
    console.error('更新备注失败:', error)
    ElMessage.error('更新备注失败')
  } finally {
    updating.value = false
  }
}

// 删除好友
const handleDeleteFriend = async (friend: FriendResponse) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除好友 ${friend.remark || friend.nickname} 吗？`,
      '删除好友',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await deleteFriend(friend.friendId)
    ElMessage.success('删除好友成功')
    
    // 从列表中移除
    friends.value = friends.value.filter(f => f.id !== friend.id)
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除好友失败:', error)
      ElMessage.error('删除好友失败')
    }
  }
}

// 页面加载时获取好友列表
onMounted(() => {
  loadFriends()
})
</script>

<style scoped>
.friend-list-container {
  padding: 20px;
  max-width: 1000px;
  margin: 0 auto;
}

.friend-list-card {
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

.search-bar {
  margin-bottom: 20px;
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

.friends-list {
  padding: 10px 0;
}

.friend-item {
  display: flex;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #ebeef5;
  cursor: pointer;
  transition: background-color 0.3s;
}

.friend-item:hover {
  background-color: #f5f7fa;
}

.friend-item:last-child {
  border-bottom: none;
}

.friend-info {
  flex: 1;
  margin-left: 15px;
  min-width: 0;
}

.name-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.nickname {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
}

.real-nickname {
  font-size: 14px;
  color: #909399;
}

.username {
  font-size: 14px;
  color: #909399;
  margin-bottom: 4px;
}

.signature {
  font-size: 13px;
  color: #606266;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.actions {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-left: 15px;
}

@media (max-width: 768px) {
  .friend-item {
    flex-direction: column;
    align-items: flex-start;
  }

  .friend-info {
    margin-left: 0;
    margin-top: 10px;
    width: 100%;
  }

  .actions {
    margin-left: 0;
    margin-top: 15px;
    width: 100%;
    justify-content: flex-end;
  }
}
</style>
