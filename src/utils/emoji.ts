/**
 * Emoji表情数据
 */

export interface EmojiItem {
  emoji: string
  name: string
  category: string
}

export interface EmojiCategory {
  name: string
  label: string
  emojis: EmojiItem[]
}

// 表情数据
export const emojiData: EmojiCategory[] = [
  {
    name: 'smileys',
    label: '😀 笑脸',
    emojis: [
      { emoji: '😀', name: '大笑', category: 'smileys' },
      { emoji: '😃', name: '开心', category: 'smileys' },
      { emoji: '😄', name: '哈哈', category: 'smileys' },
      { emoji: '😁', name: '嘿嘿', category: 'smileys' },
      { emoji: '😆', name: '笑哭', category: 'smileys' },
      { emoji: '😅', name: '尴尬笑', category: 'smileys' },
      { emoji: '🤣', name: '笑翻', category: 'smileys' },
      { emoji: '😂', name: '喜极而泣', category: 'smileys' },
      { emoji: '🙂', name: '微笑', category: 'smileys' },
      { emoji: '🙃', name: '倒脸', category: 'smileys' },
      { emoji: '😉', name: '眨眼', category: 'smileys' },
      { emoji: '😊', name: '开心笑', category: 'smileys' },
      { emoji: '😇', name: '天使', category: 'smileys' },
      { emoji: '🥰', name: '爱心', category: 'smileys' },
      { emoji: '😍', name: '花痴', category: 'smileys' },
      { emoji: '🤩', name: '星星眼', category: 'smileys' },
      { emoji: '😘', name: '飞吻', category: 'smileys' },
      { emoji: '😗', name: '亲亲', category: 'smileys' },
      { emoji: '😚', name: '害羞亲', category: 'smileys' },
      { emoji: '😙', name: '微笑亲', category: 'smileys' },
      { emoji: '🥺', name: '可怜', category: 'smileys' },
      { emoji: '😋', name: '美味', category: 'smileys' },
      { emoji: '😛', name: '吐舌', category: 'smileys' },
      { emoji: '😜', name: '眨眼吐舌', category: 'smileys' },
      { emoji: '🤪', name: '疯狂', category: 'smileys' },
      { emoji: '😝', name: '闭眼吐舌', category: 'smileys' },
      { emoji: '🤑', name: '财迷', category: 'smileys' },
      { emoji: '🤗', name: '拥抱', category: 'smileys' },
      { emoji: '🤭', name: '捂嘴笑', category: 'smileys' },
      { emoji: '🤫', name: '嘘', category: 'smileys' },
      { emoji: '🤔', name: '思考', category: 'smileys' },
      { emoji: '🤐', name: '闭嘴', category: 'smileys' }
    ]
  },
  {
    name: 'gestures',
    label: '👋 手势',
    emojis: [
      { emoji: '👋', name: '挥手', category: 'gestures' },
      { emoji: '🤚', name: '举手', category: 'gestures' },
      { emoji: '🖐️', name: '手掌', category: 'gestures' },
      { emoji: '✋', name: '停止', category: 'gestures' },
      { emoji: '🖖', name: '瓦肯举手礼', category: 'gestures' },
      { emoji: '👌', name: 'OK', category: 'gestures' },
      { emoji: '🤏', name: '一点点', category: 'gestures' },
      { emoji: '✌️', name: '胜利', category: 'gestures' },
      { emoji: '🤞', name: '交叉手指', category: 'gestures' },
      { emoji: '🤟', name: '爱你', category: 'gestures' },
      { emoji: '🤘', name: '摇滚', category: 'gestures' },
      { emoji: '🤙', name: '打电话', category: 'gestures' },
      { emoji: '👈', name: '左指', category: 'gestures' },
      { emoji: '👉', name: '右指', category: 'gestures' },
      { emoji: '👆', name: '上指', category: 'gestures' },
      { emoji: '👇', name: '下指', category: 'gestures' },
      { emoji: '☝️', name: '食指', category: 'gestures' },
      { emoji: '👍', name: '点赞', category: 'gestures' },
      { emoji: '👎', name: '踩', category: 'gestures' },
      { emoji: '✊', name: '拳头', category: 'gestures' },
      { emoji: '👊', name: '碰拳', category: 'gestures' },
      { emoji: '🤛', name: '左拳', category: 'gestures' },
      { emoji: '🤜', name: '右拳', category: 'gestures' },
      { emoji: '👏', name: '鼓掌', category: 'gestures' },
      { emoji: '🙌', name: '举双手', category: 'gestures' },
      { emoji: '👐', name: '张开手', category: 'gestures' },
      { emoji: '🤲', name: '捧手', category: 'gestures' },
      { emoji: '🤝', name: '握手', category: 'gestures' },
      { emoji: '🙏', name: '祈祷', category: 'gestures' },
      { emoji: '✍️', name: '写字', category: 'gestures' },
      { emoji: '💪', name: '肌肉', category: 'gestures' }
    ]
  },
  {
    name: 'hearts',
    label: '❤️ 爱心',
    emojis: [
      { emoji: '❤️', name: '红心', category: 'hearts' },
      { emoji: '🧡', name: '橙心', category: 'hearts' },
      { emoji: '💛', name: '黄心', category: 'hearts' },
      { emoji: '💚', name: '绿心', category: 'hearts' },
      { emoji: '💙', name: '蓝心', category: 'hearts' },
      { emoji: '💜', name: '紫心', category: 'hearts' },
      { emoji: '🖤', name: '黑心', category: 'hearts' },
      { emoji: '🤍', name: '白心', category: 'hearts' },
      { emoji: '🤎', name: '棕心', category: 'hearts' },
      { emoji: '💔', name: '心碎', category: 'hearts' },
      { emoji: '❤️‍🔥', name: '燃烧的心', category: 'hearts' },
      { emoji: '❤️‍🩹', name: '修补的心', category: 'hearts' },
      { emoji: '💕', name: '两颗心', category: 'hearts' },
      { emoji: '💞', name: '旋转的心', category: 'hearts' },
      { emoji: '💓', name: '心跳', category: 'hearts' },
      { emoji: '💗', name: '成长的心', category: 'hearts' },
      { emoji: '💖', name: '闪亮的心', category: 'hearts' },
      { emoji: '💘', name: '丘比特之箭', category: 'hearts' },
      { emoji: '💝', name: '礼物心', category: 'hearts' },
      { emoji: '💟', name: '心形装饰', category: 'hearts' }
    ]
  },
  {
    name: 'animals',
    label: '🐶 动物',
    emojis: [
      { emoji: '🐶', name: '狗', category: 'animals' },
      { emoji: '🐱', name: '猫', category: 'animals' },
      { emoji: '🐭', name: '鼠', category: 'animals' },
      { emoji: '🐹', name: '仓鼠', category: 'animals' },
      { emoji: '🐰', name: '兔', category: 'animals' },
      { emoji: '🦊', name: '狐狸', category: 'animals' },
      { emoji: '🐻', name: '熊', category: 'animals' },
      { emoji: '🐼', name: '熊猫', category: 'animals' },
      { emoji: '🐨', name: '考拉', category: 'animals' },
      { emoji: '🐯', name: '虎', category: 'animals' },
      { emoji: '🦁', name: '狮子', category: 'animals' },
      { emoji: '🐮', name: '牛', category: 'animals' },
      { emoji: '🐷', name: '猪', category: 'animals' },
      { emoji: '🐸', name: '青蛙', category: 'animals' },
      { emoji: '🐵', name: '猴', category: 'animals' },
      { emoji: '🐔', name: '鸡', category: 'animals' },
      { emoji: '🐧', name: '企鹅', category: 'animals' },
      { emoji: '🐦', name: '鸟', category: 'animals' },
      { emoji: '🐤', name: '小鸡', category: 'animals' },
      { emoji: '🦆', name: '鸭', category: 'animals' },
      { emoji: '🦅', name: '鹰', category: 'animals' },
      { emoji: '🦉', name: '猫头鹰', category: 'animals' },
      { emoji: '🦇', name: '蝙蝠', category: 'animals' },
      { emoji: '🐺', name: '狼', category: 'animals' },
      { emoji: '🐗', name: '野猪', category: 'animals' },
      { emoji: '🐴', name: '马', category: 'animals' },
      { emoji: '🦄', name: '独角兽', category: 'animals' },
      { emoji: '🐝', name: '蜜蜂', category: 'animals' },
      { emoji: '🐛', name: '毛毛虫', category: 'animals' },
      { emoji: '🦋', name: '蝴蝶', category: 'animals' },
      { emoji: '🐌', name: '蜗牛', category: 'animals' },
      { emoji: '🐞', name: '瓢虫', category: 'animals' }
    ]
  },
  {
    name: 'foods',
    label: '🍕 食物',
    emojis: [
      { emoji: '🍇', name: '葡萄', category: 'foods' },
      { emoji: '🍈', name: '甜瓜', category: 'foods' },
      { emoji: '🍉', name: '西瓜', category: 'foods' },
      { emoji: '🍊', name: '橘子', category: 'foods' },
      { emoji: '🍋', name: '柠檬', category: 'foods' },
      { emoji: '🍌', name: '香蕉', category: 'foods' },
      { emoji: '🍍', name: '菠萝', category: 'foods' },
      { emoji: '🥭', name: '芒果', category: 'foods' },
      { emoji: '🍎', name: '苹果', category: 'foods' },
      { emoji: '🍏', name: '青苹果', category: 'foods' },
      { emoji: '🍐', name: '梨', category: 'foods' },
      { emoji: '🍑', name: '桃', category: 'foods' },
      { emoji: '🍒', name: '樱桃', category: 'foods' },
      { emoji: '🍓', name: '草莓', category: 'foods' },
      { emoji: '🥝', name: '猕猴桃', category: 'foods' },
      { emoji: '🍅', name: '番茄', category: 'foods' },
      { emoji: '🥑', name: '牛油果', category: 'foods' },
      { emoji: '🍆', name: '茄子', category: 'foods' },
      { emoji: '🥔', name: '土豆', category: 'foods' },
      { emoji: '🥕', name: '胡萝卜', category: 'foods' },
      { emoji: '🌽', name: '玉米', category: 'foods' },
      { emoji: '🌶️', name: '辣椒', category: 'foods' },
      { emoji: '🥒', name: '黄瓜', category: 'foods' },
      { emoji: '🥬', name: '青菜', category: 'foods' },
      { emoji: '🍞', name: '面包', category: 'foods' },
      { emoji: '🥐', name: '牛角包', category: 'foods' },
      { emoji: '🥖', name: '法棍', category: 'foods' },
      { emoji: '🍕', name: '披萨', category: 'foods' },
      { emoji: '🍔', name: '汉堡', category: 'foods' },
      { emoji: '🍟', name: '薯条', category: 'foods' },
      { emoji: '🌭', name: '热狗', category: 'foods' },
      { emoji: '🍿', name: '爆米花', category: 'foods' }
    ]
  }
]

// 获取所有表情
export const getAllEmojis = (): EmojiItem[] => {
  return emojiData.flatMap(category => category.emojis)
}

// 搜索表情
export const searchEmojis = (keyword: string): EmojiItem[] => {
  if (!keyword) return []
  
  const lowerKeyword = keyword.toLowerCase()
  return getAllEmojis().filter(emoji => 
    emoji.name.toLowerCase().includes(lowerKeyword) ||
    emoji.emoji.includes(keyword)
  )
}

// 最近使用的表情（存储在localStorage）
const RECENT_EMOJIS_KEY = 'chat_recent_emojis'
const MAX_RECENT_EMOJIS = 32

export const getRecentEmojis = (): EmojiItem[] => {
  try {
    const stored = localStorage.getItem(RECENT_EMOJIS_KEY)
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

export const addRecentEmoji = (emoji: EmojiItem): void => {
  try {
    let recent = getRecentEmojis()
    
    // 移除已存在的相同表情
    recent = recent.filter(e => e.emoji !== emoji.emoji)
    
    // 添加到开头
    recent.unshift(emoji)
    
    // 限制数量
    if (recent.length > MAX_RECENT_EMOJIS) {
      recent = recent.slice(0, MAX_RECENT_EMOJIS)
    }
    
    localStorage.setItem(RECENT_EMOJIS_KEY, JSON.stringify(recent))
  } catch (error) {
    console.error('保存最近使用表情失败:', error)
  }
}
