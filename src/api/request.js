// 导入axios网络请求库
import axios from 'axios'
// ElementPlus全局消息提示
import { ElMessage } from 'element-plus'
// Pinia用户仓库，读取token、执行登出
import { useUserStore } from '@/stores/user'
// 路由实例，401未授权跳转登录页
import router from '@/router'

// 创建axios实例，统一基础配置
const request = axios.create({
  baseURL: '/api', // 接口统一基础前缀，所有请求自动拼接
  timeout: 10000    // 请求超时时间10秒，超时直接报错
})

/**
 * 请求拦截器
 * 每次发请求前自动执行，统一携带登录token
 */
request.interceptors.request.use(
  (config) => {
    // 获取用户仓库实例
    const userStore = useUserStore()
    // 如果存在登录凭证token，放入请求头Authorization
    if (userStore.token) {
      config.headers.Authorization = `Bearer ${userStore.token}`
    }
    return config // 返回修改后的请求配置，正常发起请求
  },
  // 请求发起前异常，抛出错误交给页面catch捕获
  (error) => Promise.reject(error)
)

/**
 * 响应拦截器
 * 后端返回数据/报错后统一处理
 */
request.interceptors.response.use(
  // 请求成功：直接剥离外层response，只返回后端业务data数据
  (response) => response.data,
  // 请求失败统一处理
  (error) => {
    // 提取后端返回错误信息，无则使用默认文案
    const msg = error.response?.data?.message || error.message || '网络请求失败'
    // 弹出错误提示
    ElMessage.error(msg)

    // 401状态码：token过期/未登录/权限失效
    if (error.response?.status === 401) {
      const userStore = useUserStore()
      userStore.logout() // 清空本地登录信息
      router.push('/login') // 强制跳转登录页
    }
    // 向外抛出错误，页面async/await的catch可捕获
    return Promise.reject(error)
  }
)

// 导出封装好的请求实例，全局接口文件统一引入使用
export default request