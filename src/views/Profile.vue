<template>
  <div class="profile-container">
    <el-card class="profile-card">
      <template #header>
        <div class="card-header">
          <el-button :icon="ArrowLeft" @click="goBack" text>返回</el-button>
          <span>个人资料</span>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="100px"
        class="profile-form"
      >
        <!-- 头像上传 -->
        <el-form-item label="头像">
          <div class="avatar-upload">
            <el-upload
              class="avatar-uploader"
              :show-file-list="false"
              :before-upload="beforeAvatarUpload"
              :http-request="handleAvatarUpload"
              :disabled="uploading"
            >
              <img v-if="formData.avatar" :src="formData.avatar" class="avatar" />
              <el-icon v-else class="avatar-uploader-icon">
                <Plus />
              </el-icon>
              <div v-if="uploading" class="upload-loading">
                <el-icon class="is-loading">
                  <Loading />
                </el-icon>
              </div>
            </el-upload>
            <div class="avatar-tips">
              <p>点击上传头像</p>
              <p class="tips-text">支持 JPG、PNG 格式，大小不超过 5MB</p>
            </div>
          </div>
        </el-form-item>

        <!-- 用户名（只读） -->
        <el-form-item label="用户名">
          <el-input v-model="formData.username" disabled />
        </el-form-item>

        <!-- 昵称 -->
        <el-form-item label="昵称" prop="nickname">
          <el-input
            v-model="formData.nickname"
            placeholder="请输入昵称"
            maxlength="50"
            show-word-limit
          />
        </el-form-item>

        <!-- 个性签名 -->
        <el-form-item label="个性签名" prop="signature">
          <el-input
            v-model="formData.signature"
            type="textarea"
            :rows="3"
            placeholder="请输入个性签名"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>

        <!-- 性别 -->
        <el-form-item label="性别" prop="gender">
          <el-radio-group v-model="formData.gender">
            <el-radio label="male">男</el-radio>
            <el-radio label="female">女</el-radio>
            <el-radio label="unknown">保密</el-radio>
          </el-radio-group>
        </el-form-item>

        <!-- 生日 -->
        <el-form-item label="生日" prop="birthday">
          <el-date-picker
            v-model="formData.birthday"
            type="date"
            placeholder="选择日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>

        <!-- 地区 -->
        <el-form-item label="地区" prop="region">
          <el-input
            v-model="formData.region"
            placeholder="请输入地区"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>

        <!-- 按钮组 -->
        <el-form-item>
          <el-button type="primary" @click="handleSubmit" :loading="loading">
            保存修改
          </el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Plus, Loading, ArrowLeft } from '@element-plus/icons-vue'
import { getCurrentUserInfo, updateUserInfo, uploadAvatar } from '@/api/user'
import { useUserStore } from '@/stores/user'
import type { FormInstance, FormRules, UploadRequestOptions } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()

// 表单引用
const formRef = ref<FormInstance>()

// 表单数据
const formData = reactive({
  username: '',
  nickname: '',
  avatar: '',
  signature: '',
  gender: 'unknown',
  birthday: '',
  region: ''
})

// 原始数据（用于重置）
const originalData = reactive({
  username: '',
  nickname: '',
  avatar: '',
  signature: '',
  gender: 'unknown',
  birthday: '',
  region: ''
})

// 加载状态
const loading = ref(false)
const uploading = ref(false)

// 表单验证规则
const rules = reactive<FormRules>({
  nickname: [
    { max: 50, message: '昵称长度不能超过50个字符', trigger: 'blur' }
  ],
  signature: [
    { max: 200, message: '个性签名长度不能超过200个字符', trigger: 'blur' }
  ],
  region: [
    { max: 100, message: '地区长度不能超过100个字符', trigger: 'blur' }
  ]
})

// 获取用户信息
const fetchUserInfo = async () => {
  try {
    const data = await getCurrentUserInfo()
    Object.assign(formData, data)
    Object.assign(originalData, data)
  } catch (error) {
    console.error('获取用户信息失败:', error)
    ElMessage.error('获取用户信息失败')
  }
}

// 头像上传前验证
const beforeAvatarUpload = (file: File) => {
  const isImage = file.type.startsWith('image/')
  const isLt5M = file.size / 1024 / 1024 < 5

  if (!isImage) {
    ElMessage.error('只能上传图片文件!')
    return false
  }
  if (!isLt5M) {
    ElMessage.error('图片大小不能超过 5MB!')
    return false
  }
  return true
}

// 处理头像上传
const handleAvatarUpload = async (options: UploadRequestOptions) => {
  uploading.value = true
  try {
    const data = await uploadAvatar(options.file as File)
    formData.avatar = data.url
    ElMessage.success('头像上传成功')
  } catch (error) {
    console.error('头像上传失败:', error)
    ElMessage.error('头像上传失败')
  } finally {
    uploading.value = false
  }
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        await updateUserInfo({
          nickname: formData.nickname,
          avatar: formData.avatar,
          signature: formData.signature,
          gender: formData.gender,
          birthday: formData.birthday,
          region: formData.region
        })
        ElMessage.success('保存成功')
        Object.assign(originalData, formData)
        
        // 刷新用户信息到store
        const updatedUserInfo = await getCurrentUserInfo()
        userStore.setUserInfo(updatedUserInfo)
      } catch (error) {
        console.error('保存失败:', error)
        ElMessage.error('保存失败')
      } finally {
        loading.value = false
      }
    }
  })
}

// 返回上一页
const goBack = () => {
  router.back()
}

// 重置表单
const handleReset = () => {
  Object.assign(formData, originalData)
  formRef.value?.clearValidate()
}

// 页面加载时获取用户信息
onMounted(() => {
  fetchUserInfo()
})
</script>

<style scoped>
.profile-container {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
}

.profile-card {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 18px;
  font-weight: bold;
}

.profile-form {
  padding: 20px;
}

.avatar-upload {
  display: flex;
  align-items: center;
  gap: 20px;
}

.avatar-uploader {
  position: relative;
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

.avatar {
  width: 120px;
  height: 120px;
  display: block;
  object-fit: cover;
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
}

.upload-loading {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
}

.upload-loading .el-icon {
  font-size: 28px;
  color: #fff;
}

.avatar-tips {
  flex: 1;
}

.avatar-tips p {
  margin: 5px 0;
  color: #606266;
}

.tips-text {
  font-size: 12px;
  color: #909399;
}
</style>
