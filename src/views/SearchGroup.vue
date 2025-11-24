<template>
  <div class="search-group-page">
    <el-card class="search-card">
      <!-- 头部 -->
      <template #header>
        <div class="card-header">
          <el-button :icon="ArrowLeft" @click="goBack" text>返回</el-button>
          <span class="title">搜索群组</span>
        </div>
      </template>

      <!-- 搜索框 -->
      <div class="search-section">
        <el-input
          v-model="searchKeyword"
          placeholder="输入群组名称或描述搜索"
          :prefix-icon="Search"
          clearable
          size="large"
          @keyup.enter="handleSearch"
          class="search-input"
        >
          <template #append>
            <el-button :icon="Search" @click="handleSearch" :loading="searching">
              搜索
            </el-button>
          </template>
        </el-input>
      </div>

      <!-- 搜索结果 -->
      <div v-if="searched" class="results-section">
        <div v-if="searchResults.length > 0" class="results-list">
          <div
            v-for="group in searchResults"
            :key="group.id"
            class="group-item"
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
              <el-button
                v-if="isGroupMember(group.id)"
                type="success"
                plain
                disabled
              >
                已加入
              </el-button>
              <el-button
                v-else-if="isGroupFull(group)"
                type="info"
                plain
                disabled
              >
                群组已满
              </el-button>
              <el-button
                v-else
                type="primary"
                @click="handleJoinGroup(group)"
                :loading="joiningGroupId === group.id"
              >
                加入群组
              </el-button>
              <el-button
                :icon="View"
                @click="viewGroupDetail(group.id)"
                circle
              />
            </div>
          </div>
        </div>

        <el-empty
          v-else
          description="没有找到相关群组"
          :image-size="120"
        />
      </div>

      <!-- 初始提示 -->
      <div v-else class="empty-hint">
        <el-icon :size="80" color="#909399">
          <Search />
        </el-icon>
        <p>输入关键词搜索群组</p>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowLeft, Search, View } from '@element-plus/icons-vue'
import { searchGroups, joinGroup, getMyGroups, type GroupResponse } from '@/api/group'

const router = useRouter()

const searchKeyword = ref('')
const searching = ref(false)
const searched = ref(false)
const searchResults = ref<GroupResponse[]>([])
const myGroups = ref<GroupResponse[]>([])
const joiningGroupId = ref<number | null>(null)

// 加载我的群组列表
const loadMyGroups = async () => {
  try {
    myGroups.value = await getMyGroups()
  } catch (error) {
    console.error('加载群组列表失败:', error)
  }
}

// 检查是否已加入群组
const isGroupMember = (groupId: number) => {
  return myGroups.value.some(g => g.id === groupId)
}

// 检查群组是否已满
const isGroupFull = (group: GroupResponse) => {
  return group.memberCount >= group.maxMemberCount
}

// 搜索群组
const handleSearch = async () => {
  if (!searchKeyword.value.trim()) {
    ElMessage.warning('请输入搜索关键词')
    return
  }

  searching.value = true
  try {
    searchResults.value = await searchGroups(searchKeyword.value)
    searched.value = true
    
    if (searchResults.value.length === 0) {
      ElMessage.info('没有找到相关群组')
    }
  } catch (error: any) {
    console.error('搜索群组失败:', error)
    ElMessage.error(error.response?.data?.message || '搜索失败')
  } finally {
    searching.value = false
  }
}

// 加入群组
const handleJoinGroup = async (group: GroupResponse) => {
  try {
    await ElMessageBox.confirm(
      `确定要加入群组"${group.name}"吗？`,
      '加入群组',
      { type: 'info' }
    )

    joiningGroupId.value = group.id
    await joinGroup(group.id)
    
    ElMessage.success('加入群组成功')
    
    // 重新加载我的群组列表
    await loadMyGroups()
    
    // 可选：跳转到群组详情
    router.push(`/group/${group.id}`)
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('加入群组失败:', error)
      ElMessage.error(error.response?.data?.message || '加入失败')
    }
  } finally {
    joiningGroupId.value = null
  }
}

// 查看群组详情
const viewGroupDetail = (groupId: number) => {
  router.push(`/group/${groupId}`)
}

// 返回
const goBack = () => {
  router.back()
}

// 初始化
loadMyGroups()
</script>

<style scoped>
.search-group-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 40px 20px;
  display: flex;
  justify-content: center;
  align-items: flex-start;
}

.search-card {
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
  font-size: 18px;
  font-weight: 600;
}

.search-section {
  margin-bottom: 30px;
}

.search-input {
  width: 100%;
}

.results-section {
  margin-top: 20px;
}

.results-list {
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
  transition: all 0.3s;
}

.group-item:hover {
  border-color: var(--el-color-primary);
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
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
  gap: 8px;
  align-items: center;
}

.empty-hint {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  color: #909399;
}

.empty-hint p {
  margin-top: 20px;
  font-size: 16px;
}
</style>
