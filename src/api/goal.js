import request from './request'

/** 个人目标 API - 组员2模块 */
export const goalApi = {
  getList(params) {
    return request.get('/goals', { params })
  },
  getById(id) {
    return request.get(`/goals/${id}`)
  },
  create(data) {
    return request.post('/goals', data)
  },
  update(id, data) {
    return request.put(`/goals/${id}`, data)
  },
  remove(id) {
    return request.delete(`/goals/${id}`)
  },
  getRecords(params) {
    return request.get('/goalRecords', { params })
  },
  createRecord(data) {
    return request.post('/goalRecords', data)
  },
  removeRecord(id) {
    return request.delete(`/goalRecords/${id}`)
  }
}
