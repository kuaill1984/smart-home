import api from '@/utils/http'
import apiConfig from '@/config/api-config'

// 格式化用户信息响应，确保roles字段是数组格式
function formatUserInfoResponse(userInfo: any) {
  if (!userInfo) return userInfo
  
  // 将roles字符串转换为数组
  if (typeof userInfo.roles === 'string') {
    userInfo.roles = [userInfo.roles]
  } else if (!Array.isArray(userInfo.roles)) {
    // 如果roles不是数组或字符串，则设置为空数组
    userInfo.roles = []
  }
  
  return userInfo
}

// 当需要使用Mock数据时，仍然可以导入
let UserServiceMock: any
if (apiConfig.enableMock) {
  // 动态导入Mock服务，避免在生产环境中加载
  try {
    UserServiceMock = require('@/mock/user-service-mock').UserServiceMock
  } catch (error) {
    console.warn('Mock服务未找到，使用真实API')
  }
}

export class UserService {
  // 登录
  static login(params: any) {
    // 如果启用了Mock，则使用Mock数据，否则使用真实API
    if (apiConfig.enableMock && UserServiceMock) {
      return UserServiceMock.login(params).then((response: any) => {
        // Mock服务返回的是完整的API响应格式
        if (response.code === 200 && response.data?.token) {
          return response.data
        }
        throw new Error(response.message || '登录失败')
      })
    }
    
    // 真实API调用
  return api.post({
    url: '/auth/login',
    data: params
  }).then((response: any) => {
    // HTTP工具返回的是完整的响应对象
    // 标准响应结构：{ code: 200, msg: "登录成功", data: { token, user } }
    
    console.log('Full API Response:', response)
    console.log('Response Type:', typeof response)
    console.log('Response Keys:', Object.keys(response || {}))
    
    // 提取登录数据 - 支持多种可能的格式
    let loginData = null
    
    // 格式1：标准API响应 { code, msg, data: { token, user } }
    if (response?.data?.token) {
      loginData = response.data
      console.log('✅ Using format 1: response.data (standard API response)')
    }
    // 格式2：直接返回data字段（某些特殊情况）
    else if (response?.token) {
      loginData = response
      console.log('✅ Using format 2: response (direct)')
    }
    // 格式3：嵌套的data结构
    else if (response?.data?.data?.token) {
      loginData = response.data.data
      console.log('✅ Using format 3: response.data.data (nested)')
    }
    
    console.log('📦 Extracted Login Data:', loginData)
    console.log('🔑 Has Token:', !!loginData?.token)
    
    if (!loginData || !loginData.token) {
      console.error('❌ Failed to extract token. Full response:', JSON.stringify(response, null, 2))
      throw new Error('无法解析登录响应数据，未找到token')
    }
    
    return loginData
  })
  }

  // 获取用户信息
  static getUserInfo() {
    // 如果启用了Mock，则使用Mock数据，否则使用真实API
    if (apiConfig.enableMock && UserServiceMock) {
      return UserServiceMock.getUserInfo().then((response: any) => {
        // Mock服务返回的是API数据结构
        if (response.code === 200) {
          return formatUserInfoResponse(response.data)
        }
        throw new Error(response.message || '获取用户信息失败')
      })
    }
    
    // 真实API调用
    return api.get({
      url: '/user/info'
    }).then((response: any) => {
      // HTTP工具返回的是完整响应对象
      // API返回的数据在response.data中
      const apiData = response.data
      if (apiData.code === 200) {
        return formatUserInfoResponse(apiData.data)
      }
      throw new Error(apiData.message || apiData.msg || '获取用户信息失败')
    })
  }

  // 获取用户列表
  static getUserList(params: any) {
    // 如果启用了Mock，则使用Mock数据，否则使用真实API
    if (apiConfig.enableMock && UserServiceMock) {
      return UserServiceMock.getUserList(params).then((response: any) => {
        if (response.code === 200) {
          return response.data
        }
        throw new Error(response.message || '获取用户列表失败')
      })
    }
    
    // 真实API调用
    return api.get({
      url: '/user/list',
      params
    }).then((response: any) => {
      if (response.code === 200) {
        return response.data
      }
      throw new Error(response.message || '获取用户列表失败')
    })
  }
  
  // 创建用户
  static createUser(params: any) {
    // 如果启用了Mock，则使用Mock数据，否则使用真实API
    if (apiConfig.enableMock && UserServiceMock) {
      return UserServiceMock.createUser(params).then((response: any) => {
        if (response.code === 200) {
          return response.data
        }
        throw new Error(response.message || '创建用户失败')
      })
    }
    
    // 真实API调用
    return api.post({
      url: '/user',
      data: params
    }).then((response: any) => {
      if (response.code === 200) {
        return response.data
      }
      throw new Error(response.message || '创建用户失败')
    })
  }
  
  // 更新用户
  static updateUser(id: number, params: any) {
    // 如果启用了Mock，则使用Mock数据，否则使用真实API
    if (apiConfig.enableMock && UserServiceMock) {
      return UserServiceMock.updateUser(id, params).then((response: any) => {
        if (response.code === 200) {
          return response.data
        }
        throw new Error(response.message || '更新用户失败')
      })
    }
    
    // 真实API调用
    return api.put({
      url: `/user/${id}`,
      data: params
    }).then((response: any) => {
      if (response.code === 200) {
        return response.data
      }
      throw new Error(response.message || '更新用户失败')
    })
  }
  
  // 删除用户
  static deleteUser(id: number) {
    // 如果启用了Mock，则使用Mock数据，否则使用真实API
    if (apiConfig.enableMock && UserServiceMock) {
      return UserServiceMock.deleteUser(id).then((response: any) => {
        if (response.code === 200) {
          return response.data
        }
        throw new Error(response.message || '删除用户失败')
      })
    }
    
    // 真实API调用
    return api.del({
      url: `/user/${id}`
    }).then((response: any) => {
      if (response.code === 200) {
        return response.data
      }
      throw new Error(response.message || '删除用户失败')
    })
  }
  
  // 切换用户状态
  static toggleUserStatus(id: number, status: boolean) {
    // 如果启用了Mock，则使用Mock数据，否则使用真实API
    if (apiConfig.enableMock && UserServiceMock) {
      return UserServiceMock.toggleUserStatus(id, status).then((response: any) => {
        if (response.code === 200) {
          return response.data
        }
        throw new Error(response.message || '切换用户状态失败')
      })
    }
    
    // 真实API调用
    return api.put({
      url: `/user/${id}/status`,
      data: { status }
    }).then((response: any) => {
      if (response.code === 200) {
        return response.data
      }
      throw new Error(response.message || '切换用户状态失败')
    })
  }
}
