// 用户信息模拟数据
// 模拟网络延迟的工具函数
const delay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));
// 用户信息模拟数据 - 为调试导航显示问题，添加所有可能需要的角色
const userInfoMockData = {
    userId: 1,
    userName: 'admin',
    roles: ['R_SUPER', 'R_ADMIN', 'R_RECEPTION'],
    buttons: ['btn_add', 'btn_edit', 'btn_delete', 'btn_view'],
    avatar: 'https://picsum.photos/id/1/200/200',
    email: 'admin@example.com',
    phone: '13800138001'
};
// 用户列表模拟数据
const userListMockData = [
    {
        id: 1,
        avatar: 'https://picsum.photos/id/1/200/200',
        createBy: 'system',
        createTime: '2023-01-10 10:00:00',
        updateBy: 'admin',
        updateTime: '2023-06-15 15:30:00',
        status: '1', // 1: 在线
        userName: 'admin',
        userGender: '男',
        nickName: '管理员',
        userPhone: '13800138001',
        userEmail: 'admin@example.com',
        userRoles: ['R_SUPER']
    },
    {
        id: 2,
        avatar: 'https://picsum.photos/id/2/200/200',
        createBy: 'admin',
        createTime: '2023-02-15 14:20:00',
        updateBy: 'admin',
        updateTime: '2023-05-20 09:15:00',
        status: '1', // 1: 在线
        userName: 'manager',
        userGender: '女',
        nickName: '经理',
        userPhone: '13900139001',
        userEmail: 'manager@example.com',
        userRoles: ['R_ADMIN']
    },
    {
        id: 3,
        avatar: 'https://picsum.photos/id/3/200/200',
        createBy: 'admin',
        createTime: '2023-03-05 09:45:00',
        updateBy: 'manager',
        updateTime: '2023-04-10 16:20:00',
        status: '2', // 2: 离线
        userName: 'receptionist',
        userGender: '女',
        nickName: '前台接待',
        userPhone: '13700137001',
        userEmail: 'receptionist@example.com',
        userRoles: ['R_RECEPTION']
    }
];
// 分页工具函数
function definePagination(list, current = 1, size = 10) {
    const total = list.length;
    const startIndex = (current - 1) * size;
    const endIndex = startIndex + size;
    const records = list.slice(startIndex, endIndex);
    return {
        records,
        current,
        size,
        total
    };
}
// 搜索过滤工具函数
function defineSearch(list, keyword, searchFields) {
    if (!keyword)
        return list;
    const lowerKeyword = keyword.toLowerCase();
    return list.filter((item) => searchFields.some((field) => {
        const value = item[field];
        return value && String(value).toLowerCase().includes(lowerKeyword);
    }));
}
// 用户服务 Mock
export const UserServiceMock = {
    // 获取用户信息
    async getUserInfo() {
        await delay();
        return {
            code: 200,
            message: '成功',
            data: userInfoMockData
        };
    },
    // 获取用户列表
    async getUserList(params) {
        await delay();
        let filteredUsers = [...userListMockData];
        // 按关键词搜索
        if (params.keyword) {
            filteredUsers = defineSearch(filteredUsers, params.keyword, [
                'userName',
                'nickName',
                'userEmail',
                'userPhone'
            ]);
        }
        // 按姓名搜索
        if (params.name) {
            const name = params.name.toLowerCase();
            filteredUsers = filteredUsers.filter((user) => user.userName.toLowerCase().includes(name) || user.nickName.toLowerCase().includes(name));
        }
        // 按手机号搜索
        if (params.phone) {
            const phone = params.phone;
            filteredUsers = filteredUsers.filter((user) => user.userPhone.includes(phone));
        }
        // 按状态过滤
        if (params.status) {
            filteredUsers = filteredUsers.filter((user) => user.status === params.status);
        }
        // 分页
        return definePagination(filteredUsers, params.current, params.size);
    },
    // 登录
    async login(params) {
        await delay(500);
        // 简单的模拟登录验证 - 支持登录组件中提供的默认账号密码
        const validCredentials = [
            { userName: 'admin', password: 'admin123' },
            { userName: 'Super', password: '123456' },
            { userName: 'Admin', password: '123456' },
            { userName: 'User', password: '123456' }
        ];
        const isValid = validCredentials.some((cred) => cred.userName === params.userName && cred.password === params.password);
        if (isValid) {
            return {
                code: 200,
                message: '登录成功',
                data: {
                    token: 'mock-jwt-token-' + Date.now(),
                    refreshToken: 'mock-refresh-token-' + Date.now()
                }
            };
        }
        throw new Error('用户名或密码错误');
    }
};
//# sourceMappingURL=user-service-mock.js.map