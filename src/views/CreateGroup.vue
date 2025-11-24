<template>
  <div class="create-group-page">
    <el-card class="create-group-card">
      <template #header>
        <div class="card-header">
          <el-button :icon="ArrowLeft" @click="goBack" text>返回</el-button>
          <span class="title">创建群组</span>
        </div>
      </template>

      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <!-- 群组名称 -->
        <el-form-item label="群组名称" prop="name">
          <el-input 
            v-model="form.name" 
            placeholder="请输入群组名称"
            maxlength="20"
            show-word-limit
          />
        </el-form-item>

        <!-- 群组头像 -->
        <el-form-item label="群组头像">
          <el-upload
            class="avatar-uploader"
            :action="uploadUrl"
            :headers="uploadHeaders"
            :show-file-list="false"
            :on-success="handleAvatarSuccess"
            :before-upload="beforeAvatarUpload"
          >
            <img v-if="form.avatar" :src="form.avatar" class="avatar" />
            <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
          </el-upload>
          <div class="tip">建议尺寸：200x200像素</div>
        </el-form-item>

        <!-- 群组描述 -->
        <el-form-item label="群组描述">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="请输入群组描述（选填）"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>

        <!-- 选择成员 -->
        <el-form-item label="选择成员" prop="memberIds">
          <div class="member-selection">
            <el-button @click="showMemberDialog = true" :icon="Plus">
              添加成员 ({{ selectedMembers.length }})
            </el-button>
            
            <!-- 已选成员列表 -->
            <div v-if="selectedMembers.length > 0" class="selected-members">
              <el-tag
                v-for="member in selectedMembers"
                :key="member.friendId"
                closable
                @close="removeMember(member.friendId)"
                class="member-tag"
              >
                <el-avatar :src="member.avatar" :size="24" />
                <span>{{ member.nickname || member.username }}</span>
              </el-tag>
            </div>
          </div>
        </el-form-item>

        <!-- 提交按钮 -->
        <el-form-item>
          <el-button type="primary" @click="handleSubmit" :loading="loading">
            创建群组
          </el-button>
          <el-button @click="goBack">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 选择成员对话框 -->
    <el-dialog
      v-model="showMemberDialog"
      title="选择群成员"
      width="500px"
    >
      <el-input
        v-model="searchKeyword"
        placeholder="搜索好友"
        :prefix-icon="Search"
        clearable
        class="search-input"
      />

      <div class="friend-list">
        <el-checkbox-group v-model="form.memberIds">
          <div
            v-for="friend in filteredFriends"
            :key="friend.id"
            class="friend-item"
          >
            <el-checkbox :label="friend.friendId">
              <div class="friend-info">
                <el-avatar :src="friend.avatar" :size="40" />
                <div class="friend-detail">
                  <div class="friend-name">{{ friend.nickname || friend.username }}</div>
                  <div class="friend-username">@{{ friend.username }}</div>
                </div>
              </div>
            </el-checkbox>
          </div>
        </el-checkbox-group>

        <el-empty v-if="filteredFriends.length === 0" description="没有找到好友" />
      </div>

      <template #footer>
        <el-button @click="showMemberDialog = false">取消</el-button>
        <el-button type="primary" @click="confirmMembers">
          确定 ({{ form.memberIds.length }})
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules, type UploadProps } from 'element-plus'
import { ArrowLeft, Plus, Search } from '@element-plus/icons-vue'
import { createGroup } from '@/api/group'
import { getFriendList, type FriendResponse } from '@/api/friend'

const router = useRouter()
const formRef = ref<FormInstance>()
const loading = ref(false)
const showMemberDialog = ref(false)
const searchKeyword = ref('')
const friends = ref<FriendResponse[]>([])

// 表单数据
const form = ref({
  name: '',
  avatar: '',
  description: '',
  memberIds: [] as number[]
})

// 表单验证规则
const rules: FormRules = {
  name: [
    { required: true, message: '请输入群组名称', trigger: 'blur' },
    { min: 2, max: 20, message: '长度在 2 到 20 个字符', trigger: 'blur' }
  ],
  memberIds: [
    { 
      type: 'array', 
      min: 1, 
      message: '请至少选择一个成员', 
      trigger: 'change' 
    }
  ]
}

// 上传配置
const uploadUrl = computed(() => 'http://localhost:8080/api/upload/image')
const uploadHeaders = computed(() => ({
  'Authorization': `Bearer ${localStorage.getItem('token')}`
}))

// 已选成员
const selectedMembers = computed(() => {
  return friends.value.filter(f => form.value.memberIds.includes(f.friendId))
})

// 过滤后的好友列表
const filteredFriends = computed(() => {
  if (!searchKeyword.value) return friends.value
  
  const keyword = searchKeyword.value.toLowerCase()
  return friends.value.filter(f => 
    f.username.toLowerCase().includes(keyword) ||
    f.nickname?.toLowerCase().includes(keyword)
  )
})

// 加载好友列表
const loadFriends = async () => {
  try {
    const res = await getFriendList()
    friends.value = res
  } catch (error) {
    console.error('加载好友列表失败:', error)
    ElMessage.error('加载好友列表失败')
  }
}

// 头像上传成功
const handleAvatarSuccess: UploadProps['onSuccess'] = (response) => {
  if (response.code === 200) {
    form.value.avatar = response.data.url
    ElMessage.success('头像上传成功')
  } else {
    ElMessage.error(response.message || '上传失败')
  }
}

// 头像上传前验证
const beforeAvatarUpload: UploadProps['beforeUpload'] = (rawFile) => {
  if (!rawFile.type.startsWith('image/')) {
    ElMessage.error('只能上传图片文件!')
    return false
  }
  if (rawFile.size / 1024 / 1024 > 2) {
    ElMessage.error('图片大小不能超过 2MB!')
    return false
  }
  return true
}

// 移除成员
const removeMember = (memberId: number) => {
  const index = form.value.memberIds.indexOf(memberId)
  if (index > -1) {
    form.value.memberIds.splice(index, 1)
  }
}

// 确认选择成员
const confirmMembers = () => {
  showMemberDialog.value = false
}

// 提交创建
const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    
    loading.value = true
    try {
      const res = await createGroup(form.value)
      ElMessage.success('群组创建成功')
      console.log('创建的群组:', res)
      
      // 跳转到首页
      router.push('/home')
    } catch (error: any) {
      console.error('创建群组失败:', error)
      ElMessage.error(error.response?.data?.message || '创建群组失败')
    } finally {
      loading.value = false
    }
  })
}

// 返回
const goBack = () => {
  router.back()
}

onMounted(() => {
  loadFriends()
})
</script>

<style scoped>
.create-group-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 40px 20px;
  display: flex;
  justify-content: center;
  align-items: flex-start;
}

.create-group-card {
  width: 100%;
  max-width: 600px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 10px;
}

.title {
  font-size: 18px;
  font-weight: 600;
}

.avatar-uploader {
  display: inline-block;
}

.avatar-uploader :deep(.el-upload) {
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
  width: 120px;
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-uploader :deep(.el-upload:hover) {
  border-color: var(--el-color-primary);
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
}

.avatar {
  width: 120px;
  height: 120px;
  display: block;
  object-fit: cover;
}

.tip {
  font-size: 12px;
  color: #999;
  margin-top: 8px;
}

.member-selection {
  width: 100%;
}

.selected-members {
  margin-top: 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.member-tag {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
}

.search-input {
  margin-bottom: 16px;
}

.friend-list {
  max-height: 400px;
  overflow-y: auto;
}

.friend-item {
  padding: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.friend-item:last-child {
  border-bottom: none;
}

.friend-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.friend-detail {
  flex: 1;
}

.friend-name {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

.friend-username {
  font-size: 12px;
  color: #909399;
  margin-top: 2px;
}
</style>
