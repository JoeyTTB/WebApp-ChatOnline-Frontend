<template>
  <div class="group-detail-page">
    <el-card class="detail-card" v-loading="loading">
      <!-- 头部 -->
      <template #header>
        <div class="card-header">
          <el-button :icon="ArrowLeft" @click="goBack" text>返回</el-button>
          <span class="title">群组详情</span>
        </div>
      </template>

      <div v-if="groupInfo" class="group-content">
        <!-- 群组基本信息 -->
        <div class="group-info-section">
          <div class="group-header">
            <el-avatar :src="groupInfo.avatar" :size="80">
              {{ groupInfo.name.charAt(0) }}
            </el-avatar>
            <div class="group-basic">
              <h2>{{ groupInfo.name }}</h2>
              <div class="group-meta">
                <span>群主：{{ groupInfo.ownerNickname || groupInfo.ownerUsername }}</span>
                <span>成员：{{ groupInfo.memberCount }}/{{ groupInfo.maxMemberCount }}</span>
              </div>
            </div>
            <div class="group-actions">
              <el-button type="primary" :icon="ChatDotRound" @click="handleStartChat">
                进入聊天
              </el-button>
              <el-button v-if="isOwner" @click="showEditDialog = true">
                编辑群组
              </el-button>
            </div>
          </div>

          <div v-if="groupInfo.description" class="group-description">
            <h3>群组简介</h3>
            <p>{{ groupInfo.description }}</p>
          </div>
        </div>

        <el-divider />

        <!-- 群组操作 -->
        <div class="group-operations" v-if="groupInfo">
          <el-button v-if="isOwner" type="danger" plain @click="handleDissolveGroup">
            解散群组
          </el-button>
          <el-button v-else type="warning" plain @click="handleQuitGroup">
            退出群组
          </el-button>
        </div>

        <el-divider />

        <!-- 群成员列表 -->
        <div class="members-section">
          <div class="section-header">
            <h3>群成员 ({{ members.length }})</h3>
            <el-button v-if="isOwner" :icon="Plus" @click="showInviteDialog = true">
              邀请成员
            </el-button>
          </div>

          <div class="members-grid">
            <div
              v-for="member in members"
              :key="member.userId"
              class="member-card"
            >
              <el-avatar :src="member.avatar" :size="50">
                {{ member.nickname?.charAt(0) || member.username.charAt(0) }}
              </el-avatar>
              <div class="member-info">
                <div class="member-name">
                  {{ member.nickname || member.username }}
                  <el-tag v-if="member.role === 'owner'" type="danger" size="small">
                    群主
                  </el-tag>
                  <el-tag v-else-if="member.role === 'admin'" type="warning" size="small">
                    管理员
                  </el-tag>
                </div>
                <div class="member-username">@{{ member.username }}</div>
              </div>
              <el-dropdown v-if="canManageMember(member)" trigger="click">
                <el-button :icon="MoreFilled" circle size="small" />
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item v-if="isOwner && member.role === 'member'" @click="handleSetAdmin(member, true)">
                      设为管理员
                    </el-dropdown-item>
                    <el-dropdown-item v-if="isOwner && member.role === 'admin'" @click="handleSetAdmin(member, false)">
                      取消管理员
                    </el-dropdown-item>
                    <el-dropdown-item v-if="isOwner && member.role !== 'owner'" @click="handleTransferOwner(member)">
                      转让群主
                    </el-dropdown-item>
                    <el-dropdown-item v-if="canRemoveMember(member)" @click="handleRemoveMember(member)" divided>
                      移除成员
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </div>
        </div>
      </div>
    </el-card>

    <!-- 编辑群组对话框 -->
    <el-dialog
      v-model="showEditDialog"
      title="编辑群组信息"
      width="500px"
    >
      <el-form :model="editForm" :rules="editRules" ref="editFormRef" label-width="100px">
        <el-form-item label="群组名称" prop="name">
          <el-input v-model="editForm.name" maxlength="20" show-word-limit />
        </el-form-item>

        <el-form-item label="群组头像">
          <el-upload
            class="avatar-uploader"
            :action="uploadUrl"
            :headers="uploadHeaders"
            :show-file-list="false"
            :on-success="handleAvatarSuccess"
            :before-upload="beforeAvatarUpload"
          >
            <img v-if="editForm.avatar" :src="editForm.avatar" class="avatar" />
            <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
          </el-upload>
        </el-form-item>

        <el-form-item label="群组描述">
          <el-input
            v-model="editForm.description"
            type="textarea"
            :rows="3"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="showEditDialog = false">取消</el-button>
        <el-button type="primary" @click="handleUpdate" :loading="updating">
          保存
        </el-button>
      </template>
    </el-dialog>

    <!-- 邀请成员对话框 -->
    <el-dialog
      v-model="showInviteDialog"
      title="邀请成员"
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
        <el-checkbox-group v-model="inviteMemberIds">
          <div
            v-for="friend in filteredFriends"
            :key="friend.id"
            class="friend-item"
          >
            <el-checkbox :label="friend.id" :disabled="isMember(friend.id)">
              <div class="friend-info">
                <el-avatar :src="friend.avatar" :size="40" />
                <div class="friend-detail">
                  <div class="friend-name">
                    {{ friend.nickname || friend.username }}
                    <el-tag v-if="isMember(friend.id)" size="small">已加入</el-tag>
                  </div>
                  <div class="friend-username">@{{ friend.username }}</div>
                </div>
              </div>
            </el-checkbox>
          </div>
        </el-checkbox-group>

        <el-empty v-if="filteredFriends.length === 0" description="没有找到好友" />
      </div>

      <template #footer>
        <el-button @click="showInviteDialog = false">取消</el-button>
        <el-button type="primary" @click="handleInvite" :loading="inviting">
          邀请 ({{ inviteMemberIds.length }})
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules, type UploadProps } from 'element-plus'
import { ArrowLeft, Plus, Search, MoreFilled, ChatDotRound } from '@element-plus/icons-vue'
import {
  getGroupInfo,
  getGroupMembers,
  updateGroupInfo,
  inviteMembers,
  type GroupResponse,
  type GroupMemberResponse
} from '@/api/group'
import { getFriendList, type FriendResponse } from '@/api/friend'
import { createConversation } from '@/api/conversation'
import { useUserStore } from '@/stores/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const loading = ref(false)
const updating = ref(false)
const inviting = ref(false)
const showEditDialog = ref(false)
const showInviteDialog = ref(false)
const searchKeyword = ref('')
const inviteMemberIds = ref<number[]>([])

const groupInfo = ref<GroupResponse | null>(null)
const members = ref<GroupMemberResponse[]>([])
const friends = ref<FriendResponse[]>([])
const editFormRef = ref<FormInstance>()

// 编辑表单
const editForm = ref({
  name: '',
  avatar: '',
  description: ''
})

// 表单验证规则
const editRules: FormRules = {
  name: [
    { required: true, message: '请输入群组名称', trigger: 'blur' },
    { min: 2, max: 20, message: '长度在 2 到 20 个字符', trigger: 'blur' }
  ]
}

// 上传配置
const uploadUrl = computed(() => 'http://localhost:8080/api/upload/image')
const uploadHeaders = computed(() => ({
  'Authorization': `Bearer ${localStorage.getItem('token')}`
}))

// 是否是群主
const isOwner = computed(() => {
  return groupInfo.value?.ownerId === userStore.userInfo?.id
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

// 检查是否已是成员
const isMember = (userId: number) => {
  return members.value.some(m => m.userId === userId)
}

// 进入群聊
const handleStartChat = async () => {
  if (!groupInfo.value) return
  
  try {
    // 创建或获取群聊会话
    await createConversation('group', groupInfo.value.id)
    
    // 跳转到首页（会话列表会自动刷新并显示该群聊）
    router.push('/')
    ElMessage.success('进入群聊成功')
  } catch (error: any) {
    console.error('创建群聊会话失败:', error)
    ElMessage.error(error.response?.data?.message || '进入群聊失败')
  }
}

// 加载群组信息
const loadGroupInfo = async () => {
  const groupId = Number(route.params.id)
  loading.value = true
  
  try {
    const [groupRes, membersRes] = await Promise.all([
      getGroupInfo(groupId),
      getGroupMembers(groupId)
    ])
    
    groupInfo.value = groupRes
    members.value = membersRes
    
    // 初始化编辑表单
    editForm.value = {
      name: groupRes.name,
      avatar: groupRes.avatar,
      description: groupRes.description
    }
  } catch (error) {
    console.error('加载群组信息失败:', error)
    ElMessage.error('加载群组信息失败')
  } finally {
    loading.value = false
  }
}

// 加载好友列表
const loadFriends = async () => {
  try {
    friends.value = await getFriendList()
  } catch (error) {
    console.error('加载好友列表失败:', error)
  }
}

// 头像上传成功
const handleAvatarSuccess: UploadProps['onSuccess'] = (response) => {
  if (response.code === 200) {
    editForm.value.avatar = response.data.url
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

// 更新群组信息
const handleUpdate = async () => {
  if (!editFormRef.value || !groupInfo.value) return
  
  await editFormRef.value.validate(async (valid) => {
    if (!valid) return
    
    updating.value = true
    try {
      const res = await updateGroupInfo(groupInfo.value!.id, editForm.value)
      groupInfo.value = res
      ElMessage.success('群组信息更新成功')
      showEditDialog.value = false
    } catch (error: any) {
      console.error('更新群组信息失败:', error)
      ElMessage.error(error.response?.data?.message || '更新失败')
    } finally {
      updating.value = false
    }
  })
}

// 邀请成员
const handleInvite = async () => {
  if (inviteMemberIds.value.length === 0) {
    ElMessage.warning('请选择要邀请的成员')
    return
  }
  
  if (!groupInfo.value) return
  
  inviting.value = true
  try {
    await inviteMembers(groupInfo.value.id, inviteMemberIds.value)
    ElMessage.success('邀请成功')
    showInviteDialog.value = false
    inviteMemberIds.value = []
    
    // 重新加载成员列表
    await loadGroupInfo()
  } catch (error: any) {
    console.error('邀请成员失败:', error)
    ElMessage.error(error.response?.data?.message || '邀请失败')
  } finally {
    inviting.value = false
  }
}

// 检查是否可以管理成员
const canManageMember = (member: GroupMemberResponse) => {
  if (!groupInfo.value || member.userId === userStore.userInfo?.id) return false
  
  // 群主可以管理所有人（除了自己）
  if (isOwner.value) return true
  
  // 管理员可以移除普通成员
  const currentMember = members.value.find(m => m.userId === userStore.userInfo?.id)
  if (currentMember?.role === 'admin' && member.role === 'member') return true
  
  return false
}

// 检查是否可以移除成员
const canRemoveMember = (member: GroupMemberResponse) => {
  if (!groupInfo.value || member.role === 'owner') return false
  
  // 群主可以移除管理员和普通成员
  if (isOwner.value) return true
  
  // 管理员只能移除普通成员
  const currentMember = members.value.find(m => m.userId === userStore.userInfo?.id)
  if (currentMember?.role === 'admin' && member.role === 'member') return true
  
  return false
}

// 设置/取消管理员
const handleSetAdmin = async (member: GroupMemberResponse, isAdmin: boolean) => {
  if (!groupInfo.value) return
  
  try {
    await ElMessageBox.confirm(
      `确定要${isAdmin ? '设置' : '取消'}${member.nickname || member.username}为管理员吗？`,
      '提示',
      { type: 'warning' }
    )
    
    const response = await fetch(`http://localhost:8080/api/group/${groupInfo.value.id}/admin`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({ memberId: member.userId, isAdmin })
    })
    
    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || '操作失败')
    }
    
    ElMessage.success(`${isAdmin ? '设置' : '取消'}管理员成功`)
    await loadGroupInfo()
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('设置管理员失败:', error)
      ElMessage.error(error.message || '操作失败')
    }
  }
}

// 转让群主
const handleTransferOwner = async (member: GroupMemberResponse) => {
  if (!groupInfo.value) return
  
  try {
    await ElMessageBox.confirm(
      `确定要将群主转让给${member.nickname || member.username}吗？转让后您将成为普通成员。`,
      '转让群主',
      { type: 'warning', confirmButtonText: '确定转让' }
    )
    
    const response = await fetch(`http://localhost:8080/api/group/${groupInfo.value.id}/owner`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({ newOwnerId: member.userId })
    })
    
    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || '转让失败')
    }
    
    ElMessage.success('转让群主成功')
    await loadGroupInfo()
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('转让群主失败:', error)
      ElMessage.error(error.message || '转让失败')
    }
  }
}

// 移除成员
const handleRemoveMember = async (member: GroupMemberResponse) => {
  if (!groupInfo.value) return
  
  try {
    await ElMessageBox.confirm(
      `确定要将${member.nickname || member.username}移出群组吗？`,
      '移除成员',
      { type: 'warning' }
    )
    
    const response = await fetch(
      `http://localhost:8080/api/group/${groupInfo.value.id}/member/${member.userId}`,
      {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      }
    )
    
    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || '移除失败')
    }
    
    ElMessage.success('移除成员成功')
    await loadGroupInfo()
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('移除成员失败:', error)
      ElMessage.error(error.message || '移除失败')
    }
  }
}

// 退出群组
const handleQuitGroup = async () => {
  if (!groupInfo.value) return
  
  try {
    await ElMessageBox.confirm(
      '确定要退出该群组吗？',
      '退出群组',
      { type: 'warning' }
    )
    
    const response = await fetch(`http://localhost:8080/api/group/${groupInfo.value.id}/quit`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })
    
    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || '退出失败')
    }
    
    ElMessage.success('已退出群组')
    router.push('/home')
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('退出群组失败:', error)
      ElMessage.error(error.message || '退出失败')
    }
  }
}

// 解散群组
const handleDissolveGroup = async () => {
  if (!groupInfo.value) return
  
  try {
    await ElMessageBox.confirm(
      '确定要解散该群组吗？解散后所有成员将被移出，且无法恢复。',
      '解散群组',
      { type: 'error', confirmButtonText: '确定解散' }
    )
    
    const response = await fetch(`http://localhost:8080/api/group/${groupInfo.value.id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })
    
    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || '解散失败')
    }
    
    ElMessage.success('群组已解散')
    router.push('/home')
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('解散群组失败:', error)
      ElMessage.error(error.message || '解散失败')
    }
  }
}

// 返回
const goBack = () => {
  router.back()
}

onMounted(() => {
  loadGroupInfo()
  loadFriends()
})
</script>

<style scoped>
.group-detail-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 40px 20px;
  display: flex;
  justify-content: center;
  align-items: flex-start;
}

.detail-card {
  width: 100%;
  max-width: 900px;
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

.group-content {
  padding: 20px 0;
}

.group-info-section {
  margin-bottom: 30px;
}

.group-header {
  display: flex;
  align-items: flex-start;
  gap: 20px;
  margin-bottom: 20px;
}

.group-basic {
  flex: 1;
}

.group-basic h2 {
  margin: 0 0 10px 0;
  font-size: 24px;
  color: #303133;
}

.group-meta {
  display: flex;
  gap: 20px;
  color: #909399;
  font-size: 14px;
}

.group-description h3 {
  font-size: 16px;
  color: #606266;
  margin-bottom: 10px;
}

.group-description p {
  color: #606266;
  line-height: 1.6;
}

.group-operations {
  display: flex;
  justify-content: center;
  gap: 16px;
  padding: 20px 0;
}

.members-section {
  margin-top: 30px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h3 {
  font-size: 18px;
  color: #303133;
  margin: 0;
}

.members-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}

.member-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  transition: all 0.3s;
}

.member-card:hover {
  border-color: var(--el-color-primary);
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.member-info {
  flex: 1;
  min-width: 0;
}

.member-name {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 4px;
}

.member-username {
  font-size: 12px;
  color: #909399;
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
  display: flex;
  align-items: center;
  gap: 8px;
}

.friend-username {
  font-size: 12px;
  color: #909399;
  margin-top: 2px;
}
</style>
