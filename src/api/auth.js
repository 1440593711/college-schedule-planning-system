import request from './request'

/** 用户认证相关 API */
export const authApi = {
  /** 获取所有用户（用于登录匹配） */
  getUsers() {
    return request.get('/users')
  },
  /** 注册新用户 */
  register(data) {
    return request.post('/users', data)
  },
  /** 检查用户名是否存在 */
  checkUsername(username) {
    return request.get('/users', { params: { username } })
  }
}
