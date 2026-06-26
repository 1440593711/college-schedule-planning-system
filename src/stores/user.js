// 从pinia导入定义仓库的方法
import { defineStore } from 'pinia'
// 导入vue响应式API：ref定义响应式变量、computed计算属性
import { ref, computed } from 'vue'
// 导入用户相关接口请求函数
import { authApi } from '@/api/auth'

/** 用户登录状态管理仓库 */
export const useUserStore = defineStore('user', () => {
  // 从本地存储读取token，无则为空字符串，响应式存储登录凭证
  const token = ref(localStorage.getItem('token') || '')
  // 读取本地用户信息并转为对象，无数据则为null
  const userInfo = ref(JSON.parse(localStorage.getItem('userInfo') || 'null'))

  // 计算属性：判断用户是否已登录（token存在即为登录）
  const isLoggedIn = computed(() => !!token.value)
  // 计算属性：判断当前用户是否为管理员
  const isAdmin = computed(() => userInfo.value?.role === 'admin')
  // 计算属性：获取当前用户id
  const userId = computed(() => userInfo.value?.id)

  /**
   * 登录方法
   * @param {string} username 用户名
   * @param {string} password 密码
   * @returns {object} 用户信息
   */
  async function login(username, password) {
    // 请求接口获取全部用户列表
    const users = await authApi.getUsers()
    // 匹配账号密码一致的用户
    const user = users.find(
      (u) => u.username === username && u.password === password
    )
    // 未匹配到用户抛出错误
    if (!user) {
      throw new Error('用户名或密码错误')
    }
    // 伪造生成token凭证
    const fakeToken = `token_${user.id}_${Date.now()}`
    // 更新仓库内token
    token.value = fakeToken
    // 保存用户信息，剔除密码字段
    userInfo.value = { ...user, password: undefined }
    // 持久化token到本地存储
    localStorage.setItem('token', fakeToken)
    // 持久化用户信息到本地存储
    localStorage.setItem('userInfo', JSON.stringify(userInfo.value))
    return userInfo.value
  }

  /**
   * 注册方法
   * @param {object} form 注册表单数据
   * @returns {object} 新创建的用户数据
   */
  async function register(form) {
    // 校验用户名是否已被占用
    const exist = await authApi.checkUsername(form.username)
    if (exist.length > 0) {
      throw new Error('用户名已存在')
    }
    // 调用接口创建新普通用户
    const newUser = await authApi.register({
      username: form.username,
      password: form.password,
      name: form.name,
      role: 'user',
      avatar: ''
    })
    return newUser
  }

  /** 退出登录，清空状态与本地存储 */
  function logout() {
    // 清空仓库token
    token.value = ''
    // 清空仓库用户信息
    userInfo.value = null
    // 删除本地存储的登录数据
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
  }

  // 向外导出变量、计算属性、方法供组件使用
  return { token, userInfo, isLoggedIn, isAdmin, userId, login, register, logout }
})