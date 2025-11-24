<template>
  <div class="account-settings-container">
    <el-card class="settings-card">
      <template #header>
        <div class="card-header">
          <el-button :icon="ArrowLeft" @click="goBack" text>返回</el-button>
          <span>账号设置</span>
        </div>
      </template>

      <!-- 修改密码 -->
      <div class="settings-section">
        <h3>修改密码</h3>
        <el-form
          ref="passwordFormRef"
          :model="passwordForm"
          :rules="passwordRules"
          label-width="100px"
          class="password-form"
        >
          <el-form-item label="旧密码" prop="oldPassword">
            <el-input
              v-model="passwordForm.oldPassword"
              type="password"
              placeholder="请输入旧密码"
              show-password
            />
          </el-form-item>

          <el-form-item label="新密码" prop="newPassword">
            <el-input
              v-model="passwordForm.newPassword"
              type="password"
              placeholder="请输入新密码（至少8位）"
              show-password
            />
          </el-form-item>

          <el-form-item label="确认密码" prop="confirmPassword">
            <el-input
              v-model="passwordForm.confirmPassword"
              type="password"
              placeholder="请再次输入新密码"
              show-password
            />
          </el-form-item>

          <el-form-item>
            <el-button type="primary" @click="handleUpdatePassword" :loading="passwordLoading">
              修改密码
            </el-button>
            <el-button @click="handleResetPasswordForm">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 退出登录 -->
      <div class="settings-section">
        <h3>退出登录</h3>
        <p class="section-desc">退出当前账号，返回登录页面</p>
        <el-button type="danger" @click="handleLogout" :loading="logoutLoading">
          退出登录
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowLeft } from '@element-plus/icons-vue'
import { updatePassword } from '@/api/user'
import { logout } from '@/api/auth'
import type { FormInstance, FormRules } from 'element-plus'

const router = useRouter()

// 返回上一页
const goBack = () => {
  router.back()
}

// 表单引用
const passwordFormRef = ref<FormInstance>()

// 密码表单数据
const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// 加载状态
const passwordLoading = ref(false)
const logoutLoading = ref(false)

// 自定义验证规则：确认密码
const validateConfirmPassword = (rule: any, value: any, callback: any) => {
  if (value === '') {
    callback(new Error('请再次输入新密码'))
  } else if (value !== passwordForm.newPassword) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

// 密码表单验证规则
const passwordRules = reactive<FormRules>({
  oldPassword: [
    { required: true, message: '请输入旧密码', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 8, message: '密码至少8位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
})

// 修改密码
const handleUpdatePassword = async () => {
  if (!passwordFormRef.value) return

  await passwordFormRef.value.validate(async (valid) => {
    if (valid) {
      passwordLoading.value = true
      try {
        await updatePassword(passwordForm)
        ElMessage.success('密码修改成功，请重新登录')
        
        // 清除token并跳转到登录页
        setTimeout(() => {
          localStorage.removeItem('token')
          router.push('/login')
        }, 1500)
      } catch (error) {
        console.error('密码修改失败:', error)
        ElMessage.error('密码修改失败')
      } finally {
        passwordLoading.value = false
      }
    }
  })
}

// 重置密码表单
const handleResetPasswordForm = () => {
  passwordForm.oldPassword = ''
  passwordForm.newPassword = ''
  passwordForm.confirmPassword = ''
  passwordFormRef.value?.clearValidate()
}

// 退出登录
const handleLogout = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要退出登录吗？',
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    logoutLoading.value = true
    try {
      await logout()
      ElMessage.success('退出成功')
      localStorage.removeItem('token')
      router.push('/login')
    } catch (error) {
      console.error('退出失败:', error)
      ElMessage.error('退出失败')
    } finally {
      logoutLoading.value = false
    }
  } catch {
    // 用户取消
  }
}
</script>

<style scoped>
.account-settings-container {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
}

.settings-card {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 18px;
  font-weight: bold;
}

.settings-section {
  padding: 20px 0;
  border-bottom: 1px solid #ebeef5;
}

.settings-section:last-child {
  border-bottom: none;
}

.settings-section h3 {
  margin: 0 0 15px 0;
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}

.section-desc {
  margin: 0 0 15px 0;
  color: #909399;
  font-size: 14px;
}

.password-form {
  max-width: 500px;
}
</style>
