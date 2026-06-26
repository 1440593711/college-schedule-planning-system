import request from './request'

/** 日程管理 API - 组长模块 */
export const scheduleApi = {
  getList(params) {
    return request.get('/schedules', { params })
  },
  getById(id) {
    return request.get(`/schedules/${id}`)
  },
  create(data) {
    return request.post('/schedules', data)
  },
  update(id, data) {
    return request.put(`/schedules/${id}`, data)
  },
  remove(id) {
    return request.delete(`/schedules/${id}`)
  },
  getCategories() {
    return request.get('/scheduleCategories')
  },
  createCategory(data) {
    return request.post('/scheduleCategories', data)
  },
  updateCategory(id, data) {
    return request.put(`/scheduleCategories/${id}`, data)
  },
  removeCategory(id) {
    return request.delete(`/scheduleCategories/${id}`)
  }
}
