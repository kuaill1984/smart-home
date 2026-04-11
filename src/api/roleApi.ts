import request from '@/utils/http'

interface RoleParams {
  id: number | string
}

interface RoleListParams {
  page?: number
  pageSize?: number
  roleCode?: string
  roleName?: string
  [key: string]: any
}

interface ToggleStatusParams {
  enable: boolean
}

export const RoleService = {
  // 获取角色列表
  getRoleList(params?: RoleListParams) {
    return request.get({
      url: '/role/list',
      params
    })
  },

  // 创建角色
  createRole(data: {
    roleCode: string
    roleName: string
    description?: string
    status: number
    permissions: string
  }) {
    return request.post({
      url: '/role',
      data
    })
  },

  // 更新角色
  updateRole(id: number | string, data: {
    roleName: string
    description?: string
    status: number
    permissions: string
  }) {
    return request.put({
      url: `/role/${id}`,
      data
    })
  },

  // 删除角色
  deleteRole(id: number | string) {
    return request.del({
      url: `/role/${id}`
    })
  },

  // 切换角色状态
  toggleRoleStatus(id: number | string, data: ToggleStatusParams) {
    return request.put({
      url: `/role/${id}/status`,
      data
    })
  }
};