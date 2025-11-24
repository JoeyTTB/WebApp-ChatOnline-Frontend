import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/Register.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/home',
    name: 'Home',
    component: () => import('@/views/Home.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('@/views/Profile.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/settings/account',
    name: 'AccountSettings',
    component: () => import('@/views/AccountSettings.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/friend/add',
    name: 'AddFriend',
    component: () => import('@/views/AddFriend.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/friend/requests',
    name: 'FriendRequests',
    component: () => import('@/views/FriendRequests.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/friends',
    name: 'FriendList',
    component: () => import('@/views/FriendList.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/friend/:id',
    name: 'FriendDetail',
    component: () => import('@/views/FriendDetail.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/groups',
    name: 'GroupList',
    component: () => import('@/views/GroupList.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/group/create',
    name: 'CreateGroup',
    component: () => import('@/views/CreateGroup.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/group/search',
    name: 'SearchGroup',
    component: () => import('@/views/SearchGroup.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/group/:id',
    name: 'GroupDetail',
    component: () => import('@/views/GroupDetail.vue'),
    meta: { requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

// 路由守卫
router.beforeEach((to, _from, next) => {
  const token = localStorage.getItem('token')
  
  if (to.meta.requiresAuth && !token) {
    // 需要登录但未登录，跳转到登录页
    next('/login')
  } else if (!to.meta.requiresAuth && token && (to.path === '/login' || to.path === '/register')) {
    // 已登录用户访问登录/注册页，跳转到首页
    next('/home')
  } else {
    next()
  }
})

export default router
