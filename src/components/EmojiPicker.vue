<template>
  <div class="emoji-picker">
    <!-- 搜索框 -->
    <div class="emoji-search">
      <el-input
        v-model="searchKeyword"
        placeholder="搜索表情..."
        clearable
        size="small"
        :prefix-icon="Search"
      />
    </div>

    <!-- 分类标签 -->
    <div v-if="!searchKeyword" class="emoji-categories">
      <div
        v-for="category in emojiData"
        :key="category.name"
        class="category-tab"
        :class="{ active: activeCategory === category.name }"
        @click="activeCategory = category.name"
        :title="category.label"
      >
        {{ category.emojis[0].emoji }}
      </div>
    </div>

    <!-- 表情列表 -->
    <div class="emoji-list" ref="emojiListRef">
      <!-- 搜索结果 -->
      <div v-if="searchKeyword">
        <div v-if="searchResults.length > 0" class="emoji-grid">
          <div
            v-for="emoji in searchResults"
            :key="emoji.emoji"
            class="emoji-item"
            @click="selectEmoji(emoji)"
            :title="emoji.name"
          >
            {{ emoji.emoji }}
          </div>
        </div>
        <el-empty v-else description="未找到表情" :image-size="80" />
      </div>

      <!-- 分类显示 -->
      <div v-else>
        <!-- 最近使用 -->
        <div v-if="recentEmojis.length > 0" class="emoji-category">
          <div class="category-title">⏱️ 最近使用</div>
          <div class="emoji-grid">
            <div
              v-for="emoji in recentEmojis"
              :key="emoji.emoji"
              class="emoji-item"
              @click="selectEmoji(emoji)"
              :title="emoji.name"
            >
              {{ emoji.emoji }}
            </div>
          </div>
        </div>

        <!-- 当前分类 -->
        <div
          v-for="category in emojiData"
          :key="category.name"
          v-show="activeCategory === category.name"
          class="emoji-category"
        >
          <div class="category-title">{{ category.label }}</div>
          <div class="emoji-grid">
            <div
              v-for="emoji in category.emojis"
              :key="emoji.emoji"
              class="emoji-item"
              @click="selectEmoji(emoji)"
              :title="emoji.name"
            >
              {{ emoji.emoji }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { Search } from '@element-plus/icons-vue'
import {
  emojiData,
  searchEmojis,
  getRecentEmojis,
  addRecentEmoji,
  type EmojiItem
} from '@/utils/emoji'

const emit = defineEmits<{
  select: [emoji: string]
}>()

// 数据
const searchKeyword = ref('')
const activeCategory = ref('smileys')
const recentEmojis = ref<EmojiItem[]>([])
const emojiListRef = ref<HTMLElement>()

// 搜索结果
const searchResults = computed(() => {
  return searchEmojis(searchKeyword.value)
})

// 选择表情
const selectEmoji = (emoji: EmojiItem) => {
  // 添加到最近使用
  addRecentEmoji(emoji)
  
  // 更新最近使用列表
  recentEmojis.value = getRecentEmojis()
  
  // 触发选择事件
  emit('select', emoji.emoji)
}

// 加载最近使用
onMounted(() => {
  recentEmojis.value = getRecentEmojis()
})

// 监听搜索关键词，滚动到顶部
watch(searchKeyword, () => {
  if (emojiListRef.value) {
    emojiListRef.value.scrollTop = 0
  }
})
</script>

<style scoped lang="scss">
.emoji-picker {
  width: 360px;
  height: 400px;
  display: flex;
  flex-direction: column;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.emoji-search {
  padding: 12px;
  border-bottom: 1px solid #e4e7ed;
}

.emoji-categories {
  display: flex;
  gap: 4px;
  padding: 8px 12px;
  border-bottom: 1px solid #e4e7ed;
  overflow-x: auto;
  
  &::-webkit-scrollbar {
    height: 4px;
  }
  
  &::-webkit-scrollbar-thumb {
    background-color: #dcdfe6;
    border-radius: 2px;
  }
}

.category-tab {
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background-color: #f5f7fa;
  }
  
  &.active {
    background-color: #ecf5ff;
  }
}

.emoji-list {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
  
  &::-webkit-scrollbar {
    width: 6px;
  }
  
  &::-webkit-scrollbar-thumb {
    background-color: #dcdfe6;
    border-radius: 3px;
  }
}

.emoji-category {
  margin-bottom: 20px;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.category-title {
  font-size: 14px;
  font-weight: 500;
  color: #606266;
  margin-bottom: 8px;
  padding-left: 4px;
}

.emoji-grid {
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  gap: 4px;
}

.emoji-item {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background-color: #f5f7fa;
    transform: scale(1.2);
  }
  
  &:active {
    transform: scale(1.1);
  }
}
</style>
