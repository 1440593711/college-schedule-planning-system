// 导入封装好的axios请求工具
import request from './request'

/**
 * 学习计划模块接口集合 - 组员1负责模块
 * 包含计划CRUD、计划打卡相关请求
 */
export const planApi = {
  /**
   * 查询所有学习计划，支持分页/筛选参数
   * @param {Object} params 查询条件、分页参数
   * @returns Promise
   */
  getList(params) {
    return request.get('/plans', { params })
  },

  /**
   * 根据id获取单条学习计划详情
   * @param {Number|String} id 计划id
   * @returns Promise
   */
  getById(id) {
    return request.get(`/plans/${id}`)
  },

  /**
   * 新增学习计划
   * @param {Object} data 计划表单完整数据
   * @returns Promise
   */
  create(data) {
    return request.post('/plans', data)
  },

  /**
   * 修改已有学习计划
   * @param {Number|String} id 要修改的计划id
   * @param {Object} data 更新后的表单数据
   * @returns Promise
   */
  update(id, data) {
    return request.put(`/plans/${id}`, data)
  },

  /**
   * 删除指定学习计划
   * @param {Number|String} id 计划id
   * @returns Promise
   */
  remove(id) {
    return request.delete(`/plans/${id}`)
  },

  /**
   * 获取所有打卡记录，支持筛选分页
   * @param {Object} params 筛选、分页参数（可传计划id筛选对应打卡）
   * @returns Promise
   */
  getCheckIns(params) {
    return request.get('/checkIns', { params })
  },

  /**
   * 新增一条学习打卡记录
   * @param {Object} data 打卡内容、所属计划id等
   * @returns Promise
   */
  createCheckIn(data) {
    return request.post('/checkIns', data)
  },

  /**
   * 删除单条打卡记录
   * @param {Number|String} id 打卡记录id
   * @returns Promise
   */
  removeCheckIn(id) {
    return request.delete(`/checkIns/${id}`)
  }
}