/**
 * API配置文件
 * 用于控制API的使用方式，包括是否使用Mock数据等
 */

export interface ApiConfig {
  /**
   * 是否启用Mock数据
   * 当设置为true时，系统将使用本地Mock数据替代真实API请求
   */
  enableMock: boolean
  
  /**
   * API基础URL
   * 当不使用Mock数据时，请求将发送到该基础URL
   * 设置为'/api'，与后端API前缀保持一致
   */
  baseUrl: string
  
  /**
   * 请求超时时间（毫秒）
   */
  timeout: number
  
  /**
   * 是否显示加载状态
   */
  showLoading: boolean
  
  /**
   * 是否显示请求错误提示
   */
  showErrorToast: boolean
}

/**
 * API配置对象
 * 根据环境变量或本地设置进行配置
 */
const apiConfig: ApiConfig = {
  // 根据环境变量决定是否启用Mock数据
  enableMock: import.meta.env.VITE_API_ENABLE_MOCK === 'true',
  
  // API基础URL - 设为空字符串避免路径重复，因为Vite代理已处理/api前缀
  baseUrl: import.meta.env.VITE_API_URL || '/api',
  
  // 请求超时时间，默认为10秒
  timeout: import.meta.env.VITE_API_TIMEOUT ? parseInt(import.meta.env.VITE_API_TIMEOUT) : 10000,
  
  // 默认显示加载状态
  showLoading: import.meta.env.VITE_API_SHOW_LOADING !== 'false',
  
  // 默认显示错误提示
  showErrorToast: import.meta.env.VITE_API_SHOW_ERROR_TOAST !== 'false'
}

export default apiConfig