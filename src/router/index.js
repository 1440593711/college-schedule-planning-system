/** 路由配置 + 路由守卫 */
import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessage } from 'element-plus'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/auth/Login.vue'),
    meta: { guest: true }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/auth/Register.vue'),
    meta: { guest: true }
  },
  {
    path: '/',
    component: () => import('@/components/layout/FrontLayout.vue'),
    children: [
      {
        path: '',
        name: 'Home',
        component: () => import('@/views/home/Home.vue')
      },
      // ===== 组长：个人日程管理模块（用户端） =====
      {
        path: 'schedule',
        name: 'ScheduleHome',
        component: () => import('@/views/schedule/ScheduleHome.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'schedule/today',
        name: 'ScheduleToday',
        component: () => import('@/views/schedule/ScheduleToday.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'schedule/reminders',
        name: 'ScheduleReminders',
        component: () => import('@/views/schedule/ScheduleReminders.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'schedule/edit/:id?',
        name: 'ScheduleEdit',
        component: () => import('@/views/schedule/ScheduleEdit.vue'),
        meta: { requiresAuth: true }
      },
      // ===== 组员1：学习计划管理模块（用户端） =====
      {
        path: 'plan',
        name: 'PlanList',
        component: () => import('@/views/plan/PlanList.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'plan/checkin',
        name: 'PlanCheckIn',
        component: () => import('@/views/plan/PlanCheckIn.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'plan/stats',
        name: 'PlanStats',
        component: () => import('@/views/plan/PlanStats.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'plan/edit/:id?',
        name: 'PlanEdit',
        component: () => import('@/views/plan/PlanEdit.vue'),
        meta: { requiresAuth: true }
      },
      // ===== 组员2：个人目标管理模块（用户端） =====
      {
        path: 'goal',
        name: 'GoalList',
        component: () => import('@/views/goal/GoalList.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'goal/track',
        name: 'GoalTrack',
        component: () => import('@/views/goal/GoalTrack.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'goal/records',
        name: 'GoalRecords',
        component: () => import('@/views/goal/GoalRecords.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'goal/edit/:id?',
        name: 'GoalEdit',
        component: () => import('@/views/goal/GoalEdit.vue'),
        meta: { requiresAuth: true }
      }
    ]
  },
  // ===== 管理端（嵌套路由） =====
  {
    path: '/admin',
    component: () => import('@/components/layout/AdminLayout.vue'),
    meta: { requiresAuth: true, requiresAdmin: true },
    redirect: '/admin/schedules',
    children: [
      // 组长管理端
      {
        path: 'schedules',
        name: 'AdminSchedules',
        component: () => import('@/views/schedule/AdminSchedules.vue'),
        meta: { title: '全校日程管理' }
      },
      {
        path: 'schedule-categories',
        name: 'AdminScheduleCategories',
        component: () => import('@/views/schedule/AdminScheduleCategories.vue'),
        meta: { title: '日程分类配置' }
      },
      // 组员1管理端
      {
        path: 'plans',
        name: 'AdminPlans',
        component: () => import('@/views/plan/AdminPlans.vue'),
        meta: { title: '全部学习计划管理' }
      },
      {
        path: 'plan-review',
        name: 'AdminPlanReview',
        component: () => import('@/views/plan/AdminPlanReview.vue'),
        meta: { title: '计划审核管理' }
      },
      // 组员2管理端
      {
        path: 'goals',
        name: 'AdminGoals',
        component: () => import('@/views/goal/AdminGoals.vue'),
        meta: { title: '全局目标管理' }
      },
      {
        path: 'goal-archive',
        name: 'AdminGoalArchive',
        component: () => import('@/views/goal/AdminGoalArchive.vue'),
        meta: { title: '目标归档管理' }
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

/** 路由守卫：登录校验 & 管理员权限 */
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()

  if (to.meta.guest && userStore.isLoggedIn) {
    next('/')
    return
  }

  if (to.meta.requiresAuth && !userStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    next({ path: '/login', query: { redirect: to.fullPath } })
    return
  }

  if (to.meta.requiresAdmin && !userStore.isAdmin) {
    ElMessage.error('无权访问管理后台')
    next('/')
    return
  }

  next()
})

export default router
