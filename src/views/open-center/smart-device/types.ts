// 设备类型定义
export interface DeviceType {
  id: string
  name: string
  type: string
  status: 'online' | 'offline'
  lastActiveTime: string
  location: string
  // 可以根据实际需求添加更多字段
}

// 设备搜索参数类型
export interface DeviceSearchParams {
  keyword?: string
  type?: string
  status?: 'online' | 'offline'
  page?: number
  pageSize?: number
}

// 设备操作结果类型
export interface DeviceOperationResult {
  success: boolean
  message?: string
  data?: any
}