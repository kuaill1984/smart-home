import request from '@/utils/http'

// 项目管理相关API接口
export class ProjectService {
  // 获取项目列表
  static async getProjectList(params: {
    page: number
    pageSize: number
    projectName?: string
    status?: string
  }) {
    console.log('请求项目列表:', params);
    return request.get({
      url: 'project/list',
      params
    })
  }

  // 获取项目详情
  static async getProjectDetail(id: number) {
    return request.get({
      url: `project/${id}`
    })
  }

  // 创建项目
  static async createProject(data: {
    projectName: string
    description: string
    startDate: string
    endDate: string
    status: string
  }) {
    return request.post({
      url: 'project',
      data
    })
  }

  // 更新项目
  static async updateProject(id: number, data: {
    projectName?: string
    description?: string
    startDate?: string
    endDate?: string
    status?: string
  }) {
    return request.put({
      url: `project/${id}`,
      data
    })
  }

  // 删除项目
  static async deleteProject(id: number) {
    return request.del({
      url: `project/${id}`
    })
  }

  // 批量删除项目
  static async batchDeleteProjects(ids: number[]) {
    return request.del({
      url: 'project/batch',
      data: { ids }
    })
  }

  // 更新项目状态
  static async updateProjectStatus(id: number, status: string) {
    return request.put({
      url: `project/${id}/status`,
      data: { status }
    })
  }
}

// 集团管理相关API接口
export class GroupService {
  // 获取集团列表
  static async getGroupList(params: {
    page: number
    pageSize: number
    groupName?: string
    leader?: string
  }) {
    console.log('请求集团列表:', params);
    return request.get({
      url: 'group/list',
      params
    })
  }

  // 获取集团详情
  static async getGroupDetail(id: number) {
    return request.get({
      url: `group/${id}`
    })
  }

  // 创建集团
  static async createGroup(data: {
    groupName: string
    description: string
    leader: string
    contactPhone: string
    contactEmail: string
  }) {
    return request.post({
      url: 'group',
      data
    })
  }

  // 更新集团
  static async updateGroup(id: number, data: {
    groupName?: string
    description?: string
    leader?: string
    contactPhone?: string
    contactEmail?: string
  }) {
    return request.put({
      url: `group/${id}`,
      data
    })
  }

  // 删除集团
  static async deleteGroup(id: number) {
    return request.del({
      url: `group/${id}`
    })
  }

  // 批量删除集团
  static async batchDeleteGroups(ids: number[]) {
    return request.del({
      url: 'group/batch',
      data: { ids }
    })
  }

  // 获取集团下的项目列表
  static async getGroupProjects(groupId: number, params: {
    page: number
    pageSize: number
  }) {
    return request.get({
      url: `group/${groupId}/projects`,
      params
    })
  }

  // 分配项目到集团
  static async assignProjectToGroup(groupId: number, projectId: number) {
    return request.post({
      url: `group/${groupId}/projects`,
      data: { projectId }
    })
  }

  // 从集团移除项目
  static async removeProjectFromGroup(groupId: number, projectId: number) {
    return request.del({
      url: `group/${groupId}/projects/${projectId}`
    })
  }
}

// 门店管理相关API接口
export class StoreService {
  // 获取集团下的门店列表
  static async getStoreList(groupId: number, params: {
    page: number
    pageSize: number
    storeName?: string
  }) {
    return request.get({
      url: `group/${groupId}/stores`,
      params
    })
  }

  // 获取门店详情
  static async getStoreDetail(storeId: number) {
    return request.get({
      url: `store/${storeId}`
    })
  }

  // 创建门店
  static async createStore(groupId: number, data: {
    hotelName: string
    storeName: string
    address: string
    phone: string
    manager: string
    description?: string
  }) {
    return request.post({
      url: `group/${groupId}/stores`,
      data
    })
  }

  // 更新门店
  static async updateStore(storeId: number, data: {
    hotelName?: string
    storeName?: string
    address?: string
    phone?: string
    manager?: string
    description?: string
  }) {
    return request.put({
      url: `store/${storeId}`,
      data
    })
  }

  // 删除门店
  static async deleteStore(storeId: number) {
    return request.del({
      url: `store/${storeId}`
    })
  }

  // 批量删除门店
  static async batchDeleteStores(ids: number[]) {
    return request.del({
      url: 'store/batch',
      data: { ids }
    })
  }
}