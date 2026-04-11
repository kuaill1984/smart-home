import axios from 'axios';
import { useUserStore } from '@/store/modules/user';
import { ApiStatus } from './status';
import { HttpError, handleError, showError } from './error';
import { $t } from '@/locales';
import apiConfig from '@/config/api-config';
/** 请求配置常量 */
const REQUEST_TIMEOUT = 15000;
const LOGOUT_DELAY = 500;
const MAX_RETRIES = 2;
const RETRY_DELAY = 1000;
const UNAUTHORIZED_DEBOUNCE_TIME = 3000;
/** 401防抖状态 */
let isUnauthorizedErrorShown = false;
let unauthorizedTimer = null;
const { VITE_WITH_CREDENTIALS } = import.meta.env;
/** Axios实例 */
const axiosInstance = axios.create({
    timeout: apiConfig.timeout || REQUEST_TIMEOUT, // 优先使用配置中的超时设置
    baseURL: apiConfig.baseUrl, // 使用配置中的API基础URL
    withCredentials: VITE_WITH_CREDENTIALS === 'true',
    validateStatus: (status) => status >= 200 && status < 300,
    transformResponse: [
        (data, headers) => {
            const contentType = headers['content-type'];
            if (contentType?.includes('application/json')) {
                try {
                    return JSON.parse(data);
                }
                catch {
                    return data;
                }
            }
            return data;
        }
    ]
});
/** 请求拦截器 */
axiosInstance.interceptors.request.use((request) => {
    // 打印请求信息用于调试
    console.log('HTTP Request:', {
      url: request.url,
      method: request.method,
      params: request.params,
      baseURL: request.baseURL,
      fullURL: `${request.baseURL}${request.url}`
    });
    
    // 在拦截器中获取用户store实例
    const userStore = useUserStore();
    const { accessToken } = userStore;
    console.log('User Store Access Token:', accessToken ? 'Available' : 'Not available');
    if (accessToken)
        request.headers.set('Authorization', `Bearer ${accessToken}`);
    if (request.data && !(request.data instanceof FormData) && !request.headers['Content-Type']) {
        request.headers.set('Content-Type', 'application/json');
        request.data = JSON.stringify(request.data);
    }
    return request;
}, (error) => {
    showError(createHttpError($t('httpMsg.requestConfigError'), ApiStatus.error));
    return Promise.reject(error);
});
/** 响应拦截器 */
axiosInstance.interceptors.response.use((response) => {
    // 打印响应信息用于调试
    console.log('HTTP Response:', {
      url: response.config.url,
      status: response.status,
      data: response.data
    });
    
    const { code, message, msg } = response.data;
    // 兼容后端返回的message字段
    const responseMessage = msg || message;
    
    // 后端使用200作为成功状态码
    if (code === 200 || code === ApiStatus.success) return response.data;
    
    // 处理认证错误
    if (code === ApiStatus.unauthorized) {
      console.error('认证错误:', { code, message: responseMessage });
      handleUnauthorizedError(responseMessage, response.config);
    }
    
    // 抛出其他错误
    throw createHttpError(responseMessage || $t('httpMsg.requestFailed'), code, response.config);
}, (error) => {
    // 打印详细错误信息到控制台，便于调试
    console.error('HTTP Response Error Details:', {
      url: error.config?.url,
      status: error.response?.status,
      message: error.message,
      response: error.response?.data,
      config: {
        baseURL: error.config?.baseURL,
        timeout: error.config?.timeout,
        method: error.config?.method
      },
      isNetworkError: !error.response,
      code: error.code
    });
    
    if (error.response?.status === ApiStatus.unauthorized) handleUnauthorizedError(undefined, error.config);
    return Promise.reject(handleError(error));
});
/** 统一创建HttpError */
function createHttpError(message, code, config) {
    return new HttpError(message, code, {
      url: config?.url,
      method: config?.method?.toUpperCase(),
      data: config?.data
    });
}
/** 处理401错误（带防抖） */
function handleUnauthorizedError(message, config) {
    const error = createHttpError(message || $t('httpMsg.unauthorized'), ApiStatus.unauthorized, config);

    if (!isUnauthorizedErrorShown) {
        isUnauthorizedErrorShown = true;
        logOut();

        unauthorizedTimer = setTimeout(resetUnauthorizedError, UNAUTHORIZED_DEBOUNCE_TIME);

        showError(error, true);
        throw error;
    }

    throw error;
}
/** 重置401防抖状态 */
function resetUnauthorizedError() {
    isUnauthorizedErrorShown = false;
    if (unauthorizedTimer)
        clearTimeout(unauthorizedTimer);
    unauthorizedTimer = null;
}
/** 退出登录函数 */
function logOut() {
    setTimeout(() => {
        useUserStore().logOut();
    }, LOGOUT_DELAY);
}
/** 是否需要重试 */
function shouldRetry(statusCode) {
    return [
        ApiStatus.requestTimeout,
        ApiStatus.internalServerError,
        ApiStatus.badGateway,
        ApiStatus.serviceUnavailable,
        ApiStatus.gatewayTimeout
    ].includes(statusCode);
}
/** 请求重试逻辑 */
async function retryRequest(config, retries = MAX_RETRIES) {
    try {
        return await request(config);
    }
    catch (error) {
        if (retries > 0 && error instanceof HttpError && shouldRetry(error.code)) {
            await delay(RETRY_DELAY);
            return retryRequest(config, retries - 1);
        }
        throw error;
    }
}
/** 延迟函数 */
function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
/** 请求函数 */
async function request(config) {
    // POST | PUT 参数自动填充
    if (['POST', 'PUT'].includes(config.method?.toUpperCase() || '') &&
        config.params &&
        !config.data) {
        config.data = config.params;
        config.params = undefined;
    }

    try {
        // 注意：响应拦截器成功时已经返回了response.data
        const res = await axiosInstance.request(config);
        return res;
    } catch (error) {
        if (error instanceof HttpError && error.code !== ApiStatus.unauthorized) {
            const showMsg = config.showErrorMessage !== false;
            showError(error, showMsg);
        }
        return Promise.reject(error);
    }
}
/** API方法集合 */
const api = {
    get(config) {
        return retryRequest({ ...config, method: 'GET' });
    },
    post(config) {
        return retryRequest({ ...config, method: 'POST' });
    },
    put(config) {
        return retryRequest({ ...config, method: 'PUT' });
    },
    del(config) {
        return retryRequest({ ...config, method: 'DELETE' });
    },
    request(config) {
        return retryRequest(config);
    }
};
export default api;
//# sourceMappingURL=index.js.map