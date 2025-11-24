<template>
  <div class="add-friend-container">
    <el-card class="search-card">
      <template #header>
        <div class="card-header">
          <el-button :icon="ArrowLeft" @click="goBack" text>返回</el-button>
          <span>添加好友</span>
        </div>
      </template>

      <!-- 搜索框 -->
      <div class="search-box">
        <el-input
          v-model="searchKeyword"
          placeholder="请输入用户名或昵称搜索"
          clearable
          @keyup.enter="handleSearch"
        >
          <template #append>
            <el-button :icon="Search" @click="handleSearch" :loading="searching">
              搜索
            </el-button>
          </template>
        </el-input>
      </div>

      <!-- 搜索结果 -->
      <div v-if="searchResults.length > 0" class="search-results">
        <div class="result-title">搜索结果</div>
        <el-scrollbar height="400px">
          <div
            v-for="user in searchResults"
            :key="user.id"
            class="user-item"
          >
            <el-avatar :size="50" :src="user.avatar">
              {{ user.nickname?.charAt(0) }}
            </el-avatar>
            <div class="user-info">
              <div class="nickname">{{ user.nickname }}</div>
              <div class="username">@{{ user.username }}</div>
              <div v-if="user.signature" class="signature">{{ user.signature }}</div>
            </div>
            <el-button
              type="primary"
              @click="showAddDialog(user)"
              :disabled="isFriend(user.id)"
            >
              {{ isFriend(user.id) ? '已添加' : '添加好友' }}
            </el-button>
          </div>
        </el-scrollbar>
      </div>

      <!-- 空状态 -->
      <el-empty
        v-else-if="searched && searchResults.length === 0"
        description="未找到相关用户"
      />
    </el-card>

    <!-- 添加好友对话框 -->
    <el-dialog
      v-model="addDialogVisible"
      title="发送好友申请"
      width="500px"
    >
      <el-form :model="addForm" label-width="80px">
        <el-form-item label="用户">
          <div class="dialog-user-info">
            <el-avatar :size="40" :src="selectedUser?.avatar">
              {{ selectedUser?.nickname?.charAt(0) }}
            </el-avatar>
            <div class="user-details">
              <div class="nickname">{{ selectedUser?.nickname }}</div>
              <div class="username">@{{ selectedUser?.username }}</div>
            </div>
          </div>
        </el-form-item>
        <el-form-item label="申请消息">
          <el-input
            v-model="addForm.message"
            type="textarea"
            :rows="3"
            placeholder="请输入申请消息（选填）"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSendRequest" :loading="sending">
          发送申请
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Search, ArrowLeft } from '@element-plus/icons-vue'
import { searchUsers, type UserInfo } from '@/api/user'
import { sendFriendRequest, getFriendList, type FriendResponse } from '@/api/friend'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()

// 搜索相关
const searchKeyword = ref('')
const searching = ref(false)
const searched = ref(false)
const searchResults = ref<UserInfo[]>([])

// 好友列表
const friendList = ref<FriendResponse[]>([])

// 添加好友对话框
const addDialogVisible = ref(false)
const selectedUser = ref<UserInfo | null>(null)
const sending = ref(false)
const addForm = reactive({
  message: ''
})

// 搜索用户
const handleSearch = async () => {
  if (!searchKeyword.value.trim()) {
    ElMessage.warning('请输入搜索关键词')
    return
  }

  searching.value = true
  searched.value = true
  try {
    const data = await searchUsers({
      keyword: searchKeyword.value,
      page: 1,
      size: 20
    })
    searchResults.value = data
  } catch (error) {
    console.error('搜索失败:', error)
    ElMessage.error('搜索失败')
  } finally {
    searching.value = false
  }
}

// 判断是否已经是好友
const isFriend = (userId: number | string) => {
  const id = typeof userId === 'string' ? parseInt(userId) : userId
  return friendList.value.some(friend => friend.friendId === id)
}

// 显示添加对话框
const showAddDialog = (user: UserInfo) => {
  selectedUser.value = user
  // 使用当前登录用户的昵称
  const currentNickname = userStore.userInfo?.nickname || '用户'
  addForm.message = `我是 ${currentNickname}`
  addDialogVisible.value = true
}

// 返回上一页
const goBack = () => {
  router.back()
}

// 发送好友申请
const handleSendRequest = async () => {
  if (!selectedUser.value) return

  sending.value = true
  try {
    await sendFriendRequest({
      friendId: selectedUser.value.id,
      message: addForm.message
    })
    ElMessage.success('好友申请已发送')
    addDialogVisible.value = false
    
    // 刷新好友列表
    await loadFriendList()
  } catch (error) {
    console.error('发送申请失败:', error)
    ElMessage.error('发送申请失败')
  } finally {
    sending.value = false
  }
}

// 加载好友列表
const loadFriendList = async () => {
  try {
    const data = await getFriendList()
    friendList.value = data
  } catch (error) {
    console.error('加载好友列表失败:', error)
  }
}

// 页面加载时获取好友列表
onMounted(() => {
  loadFriendList()
})
</script>

<style scoped>
.add-friend-container {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
}

.search-card {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 18px;
  font-weight: bold;
}

.search-box {
  margin-bottom: 20px;
}

.search-results {
  margin-top: 20px;
}

.result-title {
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 15px;
  color: #303133;
}

.user-item {
  display: flex;
  align-items: center;
  padding: 15px;
  border-bottom: 1px solid #ebeef5;
  transition: background-color 0.3s;
}

.user-item:hover {
  background-color: #f5f7fa;
}

.user-item:last-child {
  border-bottom: none;
}

.user-info {
  flex: 1;
  margin-left: 15px;
}

.nickname {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
}

.username {
  font-size: 14px;
  color: #909399;
  margin-bottom: 4px;
}

.signature {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.dialog-user-info {
  display: flex;
  align-items: center;
}

.user-details {
  margin-left: 12px;
}

.user-details .nickname {
  margin-bottom: 2px;
}

.user-details .username {
  margin-bottom: 0;
}
</style>
