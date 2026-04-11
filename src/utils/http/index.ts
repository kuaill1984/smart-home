import axios, { AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig, AxiosRequestHeaders } from 'axios'
import { useUserStore } from '@/store/modules/user'
import { ApiStatus } from './status'
import { HttpError, handleError, showError } from './error'
import { $t } from '@/locales'
import apiConfig from '@/config/api-config'

// 在模块级别获取用户store实例，避免在拦截器中重复调用useUserStore()
const userStore = useUserStore()

/** 请求配置常量 */
const REQUEST_TIMEOUT = 15000
const LOGOUT_DELAY = 500
const MAX_RETRIES = 2
const RETRY_DELAY = 1000
const UNAUTHORIZED_DEBOUNCE_TIME = 3000

/** 401防抖状态 */
let isUnauthorizedErrorShown = false
let unauthorizedTimer: NodeJS.Timeout | null = null

/** 扩展 AxiosRequestConfig */
interface ExtendedAxiosRequestConfig extends AxiosRequestConfig {
  showErrorMessage?: boolean
}

const { VITE_WITH_CREDENTIALS } = import.meta.env

/** Axios 实例 */
const axiosInstance = axios.create({
  timeout: apiConfig.timeout || REQUEST_TIMEOUT, // 优先使用配置中的超时设置
  baseURL: apiConfig.baseUrl, // 使用配置中的 API 基础 URL
  withCredentials: VITE_WITH_CREDENTIALS === 'true',
  // 接受所有 HTTP 状态码，让响应拦截器根据响应体中的 code 字段判断成功或失败
  // 这样即使后端返回 500 状态码，只要响应体中 code=200，也会被视为成功
  validateStatus: (status) => true,
  transformResponse: [
    (data, headers) => {
      const contentType = headers['content-type']
      if (contentType?.includes('application/json')) {
        try {
          return JSON.parse(data)
        } catch (error) {
          console.error('JSON 解析错误:', error)
          return data
        }
      }
      return data
    }
  ]
})

// 打印Axios实例配置，用于调试
console.log('Axios Instance Config:', {
  baseURL: axiosInstance.defaults.baseURL,
  timeout: axiosInstance.defaults.timeout,
  withCredentials: axiosInstance.defaults.withCredentials
})

/** 请求拦截器 */
axiosInstance.interceptors.request.use(
  (request: InternalAxiosRequestConfig) => {
    // 打印请求信息到控制台（浏览器控制台可查看）
    console.log('HTTP Request:', {
      url: request.url,
      method: request.method,
      params: request.params,
      baseURL: request.baseURL,
      fullURL: request.baseURL && request.url ? `${request.baseURL}${request.url}` : undefined
    })
    
      // 特殊的调试标记，用于在构建时检测拦截器是否正常工作
    console.log('AXIOS_INTERCEPTOR_DEBUG: Request Interceptor Executed')
    
    // 打印请求完整信息，包含超时设置等
    console.log('HTTP Request Details:', {
      url: request.url,
      method: request.method,
      params: request.params,
      data: request.data,
      baseURL: request.baseURL,
      timeout: request.timeout || axiosInstance.defaults.timeout,
      fullURL: request.baseURL && request.url ? `${request.baseURL}${request.url}` : undefined
    })
    
    // 详细记录用户store状态
    const { accessToken, isLogin } = userStore;
    console.log('User Store State:', {
      accessToken: accessToken ? 'Available (length: ' + accessToken.length + ')' : 'Not available',
      isLogin: isLogin
    });
    
    // 检查localStorage中的持久化数据
    const localStorageUser = localStorage.getItem('user');
    console.log('LocalStorage User Data:', localStorageUser ? 'Available' : 'Not available');
    
    if (accessToken) {
      // 确保headers对象存在
      if (!request.headers) {
          request.headers = ({} as AxiosRequestHeaders);
        }
      
      // 设置正确的Bearer格式Authorization头
      const authHeader = `Bearer ${accessToken}`;
      request.headers.set('Authorization', authHeader);
      
      // 确认Authorization头是否正确设置
      const setAuthHeader = request.headers.get('Authorization');
      console.log('Authorization header set:', setAuthHeader);
      console.log('Authorization header format check:', typeof setAuthHeader === 'string' && setAuthHeader.startsWith('Bearer ') ? 'Correct format' : 'Incorrect format');
      
      // 创建一个自定义的请求配置字段，用于标记token已添加
      (request as any)._hasAuthToken = true;
    } else {
      console.warn('No access token available in user store');
      (request as any)._hasAuthToken = false;
    }

    if (request.data && !(request.data instanceof FormData) && !request.headers['Content-Type']) {
      request.headers.set('Content-Type', 'application/json')
      request.data = JSON.stringify(request.data)
    }

    return request
  },
  (error) => {
    console.error('HTTP Request Error:', error)
    const errorMessage = 'message' in error ? error.message : '未知请求错误'
    showError(createHttpError($t('httpMsg.requestConfigError'), ApiStatus.error, error.config))
    return Promise.reject(error)
  }
)

/** 响应拦截器 */
axiosInstance.interceptors.response.use(
  (response: AxiosResponse<Api.Http.BaseResponse<any>>): AxiosResponse<Api.Http.BaseResponse<any>> => {
    // 打印响应信息到控制台
    console.log('HTTP Response:', {
      url: response.config.url,
      status: response.status,
      data: response.data
    })
    
    // 特别记录角色相关API的响应
    if (response.config.url?.includes('/role')) {
      console.log('=== ROLE API RESPONSE START ===');
      console.log('URL:', response.config.url);
      console.log('Method:', response.config.method);
      console.log('Response Data:', JSON.stringify(response.data, null, 2));
      console.log('Response Data Type:', typeof response.data);
      console.log('Response Data Structure:', response.data ? Object.keys(response.data) : 'No data');
      console.log('Response Code:', response.data?.code);
      console.log('Response Data Field:', response.data?.data);
      console.log('Response Data Field Type:', typeof response.data?.data);
      console.log('=== ROLE API RESPONSE END ===');
    }
    
    // 特别记录登录API的响应
    if (response.config.url?.includes('/auth/login')) {
      console.log('=== LOGIN API RESPONSE START ===');
      console.log('URL:', response.config.url);
      console.log('Method:', response.config.method);
      console.log('Response Data:', JSON.stringify(response.data, null, 2));
      console.log('Response Data Type:', typeof response.data);
      console.log('Response Data Structure:', response.data ? Object.keys(response.data) : 'No data');
      console.log('Response Code:', response.data?.code);
      console.log('Response Data Field:', response.data?.data);
      console.log('Response Data Field Type:', typeof response.data?.data);
      if (response.data?.data) {
        console.log('Response Data Has Token:', 'token' in response.data.data);
        console.log('Response Data Token:', response.data.data.token);
        console.log('Response Data User:', response.data.data.user);
      }
      console.log('=== LOGIN API RESPONSE END ===');
    }
    
    // 安全获取响应数据
    const responseData = response.data || {};
    const code = responseData.code;
    // 安全地获取message字段
    const message = 'message' in responseData ? responseData.message : undefined;
    const msg = 'msg' in responseData ? responseData.msg : undefined;
    // 兼容后端返回的message字段
    const responseMessage = msg || message;
    
    // 确保code是数字类型
    const numericCode = typeof code === 'number' ? code : NaN;
    
    // 后端使用200或0作为成功状态码
    // 特别注意：当code为0时，即使data为undefined也应视为成功
    // 特别处理：登录API返回的是直接包含token的对象
    const isLoginApi = response.config?.url?.includes('/auth/login') || response.config?.url?.includes('/api/auth/login')
    const hasToken = typeof responseData === 'object' && responseData !== null && 'token' in responseData
    
    if (numericCode === 200 || numericCode === 0 || numericCode === ApiStatus.success || (isLoginApi && hasToken)) {
      // 再次检查角色API的返回数据
      if (response.config.url?.includes('/role')) {
        console.log('ROLE API SUCCESS RESPONSE:', {
          code: numericCode,
          message: responseMessage,
          hasData: responseData.data !== undefined,
          dataType: typeof responseData.data,
          isArray: Array.isArray(responseData.data)
        });
      }
      
      // 确保返回的响应数据不会被错误地视为失败
      // 为角色API特别处理，确保返回正确的成功响应
      if (response.config.url?.includes('/role')) {
        // 创建一个新的响应对象，避免直接修改原始对象
        const safeResponse = { ...response };
        safeResponse.data = { 
          ...responseData,
          // 确保data字段存在，即使为undefined也要设置为空数组
          // 这样可以避免在组件中处理undefined的情况
          data: responseData.data !== undefined ? responseData.data : []
        };
        // 确保角色API响应永远被视为成功，不抛出错误
        return safeResponse;
      }
      
      // 特别处理登录API的响应 - 已禁用，避免数据结构被错误包装
      // if (isLoginApi) {
      //   创建一个全新的响应对象，避免修改原始对象的只读属性
      //   return {
      //     ...response,
      //     data: { 
      //       code: 200,
      //       msg: '登录成功',
      //       data: responseData
      //     }
      //   };
      // }
      
      return response
    }
    
    // 特殊处理：如果是角色API且code=0，应该被视为成功响应
    if (response.config.url?.includes('/role') && numericCode === 0) {
      console.log('角色API特殊处理：code=0应被视为成功，不抛出错误');
      return response;
    }
    
    if (numericCode === ApiStatus.unauthorized) {
      // 确保参数类型正确
      handleUnauthorizedError(responseMessage as string | undefined, response.config)
    }
    // 确保错误消息是字符串
    const errorMessage = responseMessage ? String(responseMessage) : $t('httpMsg.requestFailed')
    throw createHttpError(errorMessage, numericCode, response.config)
  },
  (error) => {
    // 打印详细错误信息到控制台，便于调试
    console.error('HTTP Response Error Details:', {
      url: error.config?.url,
      status: error.response?.status,
      message: 'message' in error ? error.message : undefined,
      response: error.response?.data,
      config: {
        baseURL: error.config?.baseURL,
        timeout: error.config?.timeout,
        method: error.config?.method
      },
      isNetworkError: !error.response,
      code: error.code,
      stack: 'stack' in error ? error.stack : undefined
    })
    
    // 详细记录401错误信息
    if (error.response?.status === ApiStatus.unauthorized) {
      console.error('401 Unauthorized Error Details:', {
        url: error.config?.url,
        requestHeaders: error.config?.headers,
        responseHeaders: error.response?.headers,
        responseData: error.response?.data,
        userStoreState: {
          hasToken: !!userStore.accessToken,
          isLoggedIn: userStore.isLogin
        }
      });
      handleUnauthorizedError(undefined, error.config)
    }
    return Promise.reject(handleError(error))
  }
)

/** 统一创建HttpError */
function createHttpError(message: string, code: number, config?: ExtendedAxiosRequestConfig) {
  return new HttpError(message, code, {
    url: config?.url,
    method: config?.method?.toUpperCase()
  })
}

/** 处理401错误（带防抖） */
function handleUnauthorizedError(message?: string, config?: ExtendedAxiosRequestConfig): never {
  const error = createHttpError(message || $t('httpMsg.unauthorized'), ApiStatus.unauthorized, config)

  if (!isUnauthorizedErrorShown) {
    isUnauthorizedErrorShown = true
    logOut()

    unauthorizedTimer = setTimeout(resetUnauthorizedError, UNAUTHORIZED_DEBOUNCE_TIME)

    showError(error, true)
    throw error
  }

  throw error
}

/** 重置401防抖状态 */
function resetUnauthorizedError() {
  isUnauthorizedErrorShown = false
  if (unauthorizedTimer) clearTimeout(unauthorizedTimer)
  unauthorizedTimer = null
}

/** 退出登录函数 */
function logOut() {
  setTimeout(() => {
    userStore.logOut()
  }, LOGOUT_DELAY)
}

/** 是否需要重试 */
function shouldRetry(statusCode: number) {
  return [
    ApiStatus.requestTimeout,
    ApiStatus.internalServerError,
    ApiStatus.badGateway,
    ApiStatus.serviceUnavailable,
    ApiStatus.gatewayTimeout
  ].includes(statusCode)
}

/** 请求重试逻辑 */
async function retryRequest<T>(
  config: ExtendedAxiosRequestConfig,
  retries: number = MAX_RETRIES
): Promise<Api.Http.BaseResponse<T>> {
  try {
    return await request<T>(config)
  } catch (error) {
    if (retries > 0 && error instanceof HttpError && shouldRetry(error.code)) {
      await delay(RETRY_DELAY)
      return retryRequest<T>(config, retries - 1)
    }
    throw error
  }
}

/** 延迟函数 */
function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/** 请求函数 */
async function request<T = any>(config: ExtendedAxiosRequestConfig): Promise<Api.Http.BaseResponse<T>> {
  // POST | PUT 参数自动填充
  if (
    ['POST', 'PUT'].includes(config.method?.toUpperCase() || '') &&
    config.params &&
    !config.data
  ) {
    config.data = config.params
    config.params = undefined
  }

  try {
    // 获取完整的响应对象
    const res = await axiosInstance.request<Api.Http.BaseResponse<T>>(config)
    
    // 打印实际的响应结构，用于调试
    console.log('HTTP Request Response:', {
      url: config.url,
      method: config.method,
      response: res,
      data: res.data,
      hasData: res.data !== undefined,
      dataType: typeof res.data,
      isObject: typeof res.data === 'object',
      hasToken: typeof res.data === 'object' && res.data !== null && 'data' in res.data && typeof (res.data as any).data === 'object' && (res.data as any).data !== null && 'token' in (res.data as any).data
    })
    
    // 直接返回响应数据，axios拦截器已经处理过了
    return res.data
  } catch (error: any) {
    // 详细记录错误信息
    console.error('=== REQUEST ERROR DETAILS ===');
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    console.error('Error code:', error.code);
    console.error('Error stack:', error.stack);
    
    // 特别处理角色API的错误
    if (config.url?.includes('/role')) {
      console.error('=== ROLE API ERROR ===');
      console.error('Original error object:', error);
    }
    
    if (error instanceof HttpError && error.code !== ApiStatus.unauthorized) {
      const showMsg = config.showErrorMessage !== false
      showError(error, showMsg)
    }
    
    return Promise.reject(error)
  }
}

/** API方法集合 */
const api = {
  get<T>(config: ExtendedAxiosRequestConfig): Promise<Api.Http.BaseResponse<T>> {
    console.log('API GET Request:', config.url)
    return retryRequest<T>({ ...config, method: 'GET' })
  },
  post<T>(config: ExtendedAxiosRequestConfig): Promise<Api.Http.BaseResponse<T>> {
    console.log('API POST Request:', config.url)
    return retryRequest<T>({ ...config, method: 'POST' })
  },
  put<T>(config: ExtendedAxiosRequestConfig): Promise<Api.Http.BaseResponse<T>> {
    console.log('API PUT Request:', config.url)
    return retryRequest<T>({ ...config, method: 'PUT' })
  },
  del<T>(config: ExtendedAxiosRequestConfig): Promise<Api.Http.BaseResponse<T>> {
    console.log('API DELETE Request:', config.url)
    return retryRequest<T>({ ...config, method: 'DELETE' })
  },
  request<T>(config: ExtendedAxiosRequestConfig): Promise<Api.Http.BaseResponse<T>> {
    console.log('API Request:', config.url)
    return retryRequest<T>(config)
  }
}

export default api
