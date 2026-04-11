/**
 * API配置文件
 * 用于控制API的使用方式，包括是否使用Mock数据等
 */
/**
 * API配置对象
 * 根据环境变量或本地设置进行配置
 */
const apiConfig = {
    // 禁用Mock数据，使用真实后端API
    enableMock: import.meta.env.VITE_API_ENABLE_MOCK === 'true',
    // API基础URL，在开发环境使用代理前缀，生产环境使用相对路径
    baseUrl: import.meta.env.DEV ? import.meta.env.VITE_API_URL : '/api',
    // 请求超时时间，默认为10秒
    timeout: import.meta.env.VITE_API_TIMEOUT ? parseInt(import.meta.env.VITE_API_TIMEOUT) : 10000,
    // 默认显示加载状态
    showLoading: import.meta.env.VITE_API_SHOW_LOADING !== 'false',
    // 默认显示错误提示
    showErrorToast: import.meta.env.VITE_API_SHOW_ERROR_TOAST !== 'false'
};
export default apiConfig;
//# sourceMappingURL=api-config.js.map