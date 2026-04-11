/**
 * 角色相关类型定义
 */

// 角色信息类型
export interface RoleInfo {
  id: number
  roleName: string
  roleCode: string
  des: string
  enable: boolean
  createdAt: string
  updatedAt: string
}

// 角色列表数据类型
export interface RoleListData {
  records: RoleInfo[]
  current?: number
  size?: number
  total?: number
}

// 创建角色参数类型
export interface CreateRoleParams {
  roleName: string
  roleCode: string
  des: string
  enable: boolean
}

// 更新角色参数类型
export interface UpdateRoleParams {
  roleName: string
  des: string
  enable: boolean
}

// 删除角色参数类型
export interface DeleteRoleParams {
  ids: number[]
}