// 固件类型定义
export interface FirmwareType {
  id: string
  version: string
  deviceType: string
  description: string
  uploadTime: string
  status: 'active' | 'testing' | 'deprecated'
  // 可以根据实际需求添加更多字段，如文件大小、下载链接等
}

// 固件搜索参数类型
export interface FirmwareSearchParams {
  keyword?: string
  deviceType?: string
  status?: 'active' | 'testing' | 'deprecated'
  page?: number
  pageSize?: number
}

// 部署任务类型定义
export interface DeploymentTaskType {
  taskId: string
  firmwareVersion: string
  deviceCount: number
  progress: number
  status: string
  createTime: string
  // 可以根据实际需求添加更多字段，如完成时间、失败原因等
}

// 固件操作结果类型
export interface FirmwareOperationResult {
  success: boolean
  message?: string
  data?: any
}