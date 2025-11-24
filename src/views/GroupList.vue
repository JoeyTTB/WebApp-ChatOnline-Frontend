<template>
  <div class="group-list-page">
    <el-card class="group-card">
      <!-- 头部 -->
      <template #header>
        <div class="card-header">
          <el-button :icon="ArrowLeft" @click="goBack" text>返回</el-button>
          <span class="title">我的群组</span>
          <el-button type="primary" :icon="Plus" @click="goToCreateGroup">
            创建群组
          </el-button>
        </div>
      </template>

      <!-- 群组列表 -->
      <div v-if="loading" class="loading-container">
        <el-icon class="is-loading" :size="40"><Loading /></el-icon>
        <p>加载中...</p>
      </div>

      <div v-else-if="groups.length > 0" class="groups-list">
        <div
          v-for="group in groups"
          :key="group.id"
          class="group-item"
          @click="goToGroupDetail(group.id)"
        >
          <el-avatar :src="group.avatar" :size="60">
            {{ group.name.charAt(0) }}
          </el-avatar>
          
          <div class="group-info">
            <div class="group-name">{{ group.name }}</div>
            <div class="group-meta">
              <span>群主: {{ group.ownerNickname || group.ownerUsername }}</span>
              <span>成员: {{ group.memberCount }}/{{ group.maxMemberCount }}</span>
            </div>
            <div v-if="group.description" class="group-description">
              {{ group.description }}
            </div>
          </div>

          <div class="group-actions">
            <el-icon :size="20" color="#909399">
              <ArrowRight />
            </el-icon>
          </div>
        </div>
      </div>

      <el-empty
        v-else
        description="还没有加入任何群组"
        :image-size="120"
      >
        <el-button type="primary" @click="goToSearchGroup">
          搜索群组
        </el-button>
      </el-empty>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft, Plus, Loading, ArrowRight } from '@element-plus/icons-vue'
import { getMyGroups, type GroupResponse } from '@/api/group'

const router = useRouter()

const loading = ref(false)
const groups = ref<GroupResponse[]>([])

// 加载我的群组
const loadMyGroups = async () => {
  loading.value = true
  try {
    groups.value = await getMyGroups()
  } catch (error: any) {
    console.error('加载群组列表失败:', error)
    ElMessage.error(error.response?.data?.message || '加载失败')
  } finally {
    loading.value = false
  }
}

// 返回
const goBack = () => {
  router.back()
}

// 跳转到创建群组
const goToCreateGroup = () => {
  router.push('/group/create')
}

// 跳转到搜索群组
const goToSearchGroup = () => {
  router.push('/group/search')
}

// 跳转到群组详情
const goToGroupDetail = (groupId: number) => {
  router.push(`/group/${groupId}`)
}

// 初始化
onMounted(() => {
  loadMyGroups()
})
</script>

<style scoped>
.group-list-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 40px 20px;
  display: flex;
  justify-content: center;
  align-items: flex-start;
}

.group-card {
  width: 100%;
  max-width: 900px;
  min-height: 500px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 10px;
}

.title {
  flex: 1;
  font-size: 18px;
  font-weight: 600;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  color: #909399;
}

.loading-container p {
  margin-top: 16px;
  font-size: 14px;
}

.groups-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.group-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.group-item:hover {
  border-color: var(--el-color-primary);
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.group-info {
  flex: 1;
  min-width: 0;
}

.group-name {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 8px;
}

.group-meta {
  display: flex;
  gap: 16px;
  font-size: 13px;
  color: #909399;
  margin-bottom: 6px;
}

.group-description {
  font-size: 13px;
  color: #606266;
  line-height: 1.5;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.group-actions {
  display: flex;
  align-items: center;
}
</style>
