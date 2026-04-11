// 系统相关的 API 函数
import request from '@/utils/http'

// 获取服务器列表
export const getServerList = () => {
  return request({
    url: '/api/server/list',
    method: 'get'
  })
}

// 启动服务器
export const startServer = (data) => {
  return request({
    url: '/api/server/start',
    method: 'post',
    data
  })
}

// 停止服务器
export const stopServer = (data) => {
  return request({
    url: '/api/server/stop',
    method: 'post',
    data
  })
}

// 重启服务器
export const restartServer = (data) => {
  return request({
    url: '/api/server/restart',
    method: 'post',
    data
  })
}