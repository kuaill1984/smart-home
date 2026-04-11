import api from '@/utils/http';
import apiConfig from '@/config/api-config';

// 当需要使用Mock数据时，仍然可以导入
let UserServiceMock = null;
if (apiConfig.enableMock) {
  // 动态导入Mock服务，避免在生产环境中加载
  try {
    UserServiceMock = require('@/mock/user-service-mock').UserServiceMock;
  } catch (error) {
    console.warn('Mock服务未找到，使用真实API');
  }
}

export class UserService {
    // 登录
    static login(params) {
        // 如果启用了Mock，则使用Mock数据，否则使用真实API
        if (apiConfig.enableMock && UserServiceMock) {
            return UserServiceMock.login(params).then((response) => {
                if (response.code === 200) {
                    return response.data;
                }
                throw new Error(response.message || '登录失败');
            });
        }
        
        // 真实API调用
        return api.post({
            url: '/auth/login',
            data: params
        });
    }

    // 获取用户信息
    static getUserInfo() {
        // 如果启用了Mock，则使用Mock数据，否则使用真实API
        if (apiConfig.enableMock && UserServiceMock) {
            return UserServiceMock.getUserInfo().then((response) => {
                if (response.code === 200) {
                    return response.data;
                }
                throw new Error(response.message || '获取用户信息失败');
            });
        }
        
        // 真实API调用
        return api.get({
            url: '/user/info'
        });
    }

    // 获取用户列表
    static getUserList(params) {
        // 如果启用了Mock，则使用Mock数据，否则使用真实API
        if (apiConfig.enableMock && UserServiceMock) {
            return UserServiceMock.getUserList(params);
        }
        
        // 真实API调用
        return api.get({
            url: '/user/list',
            params: params
        });
    }
    
    // 创建用户 - 新增方法
    static createUser(params) {
        // 如果启用了Mock，则使用Mock数据，否则使用真实API
        if (apiConfig.enableMock && UserServiceMock) {
            return UserServiceMock.createUser(params).then((response) => {
                if (response.code === 200) {
                    return response.data;
                }
                throw new Error(response.message || '创建用户失败');
            });
        }
        
        // 真实API调用
        return api.post({
            url: '/user',
            data: params
        });
    }
    
    // 更新用户 - 新增方法
    static updateUser(id, params) {
        // 如果启用了Mock，则使用Mock数据，否则使用真实API
        if (apiConfig.enableMock && UserServiceMock) {
            return UserServiceMock.updateUser(id, params).then((response) => {
                if (response.code === 200) {
                    return response.data;
                }
                throw new Error(response.message || '更新用户失败');
            });
        }
        
        // 真实API调用
        return api.put({
            url: `/user/${id}`,
            data: params
        });
    }
    
    // 删除用户 - 新增方法
    static deleteUser(id) {
        // 如果启用了Mock，则使用Mock数据，否则使用真实API
        if (apiConfig.enableMock && UserServiceMock) {
            return UserServiceMock.deleteUser(id).then((response) => {
                if (response.code === 200) {
                    return response.data;
                }
                throw new Error(response.message || '删除用户失败');
            });
        }
        
        // 真实API调用
        return api.delete({
            url: `/user/${id}`
        });
    }
    
    // 切换用户状态 - 新增方法
    static toggleUserStatus(id, status) {
        // 如果启用了Mock，则使用Mock数据，否则使用真实API
        if (apiConfig.enableMock && UserServiceMock) {
            return UserServiceMock.toggleUserStatus(id, status).then((response) => {
                if (response.code === 200) {
                    return response.data;
                }
                throw new Error(response.message || '切换用户状态失败');
            });
        }
        
        // 真实API调用
        return api.put({
            url: `/user/${id}/status`,
            data: { status: status }
        });
    }
}