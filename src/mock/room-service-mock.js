// 模拟网络延迟的工具函数
const delay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));
// 房间模拟数据
const roomMockData = [
    {
        id: '1',
        number: '101',
        type: '标准间',
        status: 'free',
        price: 380,
        createTime: '2024-01-10 10:00:00',
        updateTime: '2024-01-15 15:30:00'
    },
    {
        id: '2',
        number: '102',
        type: '标准间',
        status: 'occupied',
        price: 380,
        checkInDate: '2024-01-20 14:00:00',
        checkOutDate: '2024-01-22 12:00:00',
        createTime: '2024-01-10 10:05:00',
        updateTime: '2024-01-20 14:00:00'
    },
    {
        id: '3',
        number: '201',
        type: '豪华间',
        status: 'dirty',
        price: 580,
        createTime: '2024-01-10 10:10:00',
        updateTime: '2024-01-20 12:00:00'
    },
    {
        id: '4',
        number: '202',
        type: '豪华间',
        status: 'free',
        price: 580,
        createTime: '2024-01-10 10:15:00',
        updateTime: '2024-01-15 15:30:00'
    },
    {
        id: '5',
        number: '301',
        type: '套房',
        status: 'maintenance',
        price: 880,
        createTime: '2024-01-10 10:20:00',
        updateTime: '2024-01-18 09:00:00'
    },
    {
        id: '6',
        number: '302',
        type: '套房',
        status: 'occupied',
        price: 880,
        checkInDate: '2024-01-19 16:00:00',
        checkOutDate: '2024-01-25 12:00:00',
        createTime: '2024-01-10 10:25:00',
        updateTime: '2024-01-19 16:00:00'
    }
];
// 生成唯一ID
const generateId = () => Math.floor(Math.random() * 1000000);
// 生成当前时间字符串
const getCurrentTime = () => new Date().toISOString().replace('T', ' ').substring(0, 19);
// 生成随机时间字符串（在最近一周内）
const getRandomTime = () => {
    const now = new Date();
    const past = new Date(now.getTime() - Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000));
    return past.toISOString().replace('T', ' ').substring(0, 19);
};
// 网关模拟数据
const gatewayMockData = [
    {
        id: 1,
        gatewayName: '主网关-1楼',
        deviceId: 'GW-2024-0001',
        ip: '192.168.1.101',
        port: 8080,
        floor: 1,
        roomNumber: '101',
        status: 'online',
        firmwareVersion: 'v1.2.3',
        createTime: '2024-01-15 10:30:00',
        updateTime: getCurrentTime()
    },
    {
        id: 2,
        gatewayName: '次网关-2楼',
        deviceId: 'GW-2024-0002',
        ip: '192.168.1.102',
        port: 8080,
        floor: 2,
        roomNumber: '201',
        status: 'online',
        firmwareVersion: 'v1.2.3',
        createTime: '2024-01-15 10:35:00',
        updateTime: getCurrentTime()
    },
    {
        id: 3,
        gatewayName: '网关-3楼',
        deviceId: 'GW-2024-0003',
        ip: '192.168.1.103',
        port: 8080,
        floor: 3,
        roomNumber: '301',
        status: 'offline',
        firmwareVersion: 'v1.2.2',
        createTime: '2024-01-15 10:40:00',
        updateTime: getRandomTime()
    },
    {
        id: 4,
        gatewayName: '网关-4楼',
        deviceId: 'GW-2024-0004',
        ip: '192.168.1.104',
        port: 8080,
        floor: 4,
        roomNumber: '401',
        status: 'online',
        firmwareVersion: 'v1.2.3',
        createTime: '2024-01-15 10:45:00',
        updateTime: getCurrentTime()
    },
    {
        id: 5,
        gatewayName: '网关-5楼',
        deviceId: 'GW-2024-0005',
        ip: '192.168.1.105',
        port: 8080,
        floor: 5,
        roomNumber: '501',
        status: 'fault',
        firmwareVersion: 'v1.2.3',
        createTime: '2024-01-15 10:50:00',
        updateTime: getRandomTime()
    }
];
// 设备模拟数据
const deviceMockData = [
    {
        id: 1,
        deviceName: '客厅空调',
        deviceType: 'airConditioner',
        deviceId: 'AC-2024-0001',
        roomNumber: '101',
        gatewayName: '主网关-1楼',
        status: 'online',
        firmwareVersion: 'v2.1.0',
        createTime: '2024-01-15 11:00:00',
        updateTime: getCurrentTime(),
        deviceValue: {
            power: true,
            temperature: 25,
            mode: 'cool',
            fanSpeed: 'medium'
        }
    },
    {
        id: 2,
        deviceName: '主卧灯光',
        deviceType: 'light',
        deviceId: 'LT-2024-0001',
        roomNumber: '101',
        gatewayName: '主网关-1楼',
        status: 'online',
        firmwareVersion: 'v1.5.0',
        createTime: '2024-01-15 11:05:00',
        updateTime: getCurrentTime(),
        deviceValue: {
            power: true,
            brightness: 80
        }
    },
    {
        id: 3,
        deviceName: '客厅窗帘',
        deviceType: 'curtain',
        deviceId: 'CT-2024-0001',
        roomNumber: '101',
        gatewayName: '主网关-1楼',
        status: 'online',
        firmwareVersion: 'v1.2.0',
        createTime: '2024-01-15 11:10:00',
        updateTime: getCurrentTime(),
        deviceValue: {
            power: true,
            openness: 50
        }
    },
    {
        id: 4,
        deviceName: '客厅电视',
        deviceType: 'tv',
        deviceId: 'TV-2024-0001',
        roomNumber: '101',
        gatewayName: '主网关-1楼',
        status: 'offline',
        firmwareVersion: 'v3.0.0',
        createTime: '2024-01-15 11:15:00',
        updateTime: getRandomTime(),
        deviceValue: {
            power: false
        }
    },
    {
        id: 5,
        deviceName: '温度传感器',
        deviceType: 'other',
        deviceId: 'TS-2024-0001',
        roomNumber: '101',
        gatewayName: '主网关-1楼',
        status: 'online',
        firmwareVersion: 'v1.0.0',
        createTime: '2024-01-15 11:20:00',
        updateTime: getCurrentTime(),
        deviceValue: 24.5
    }
];
// 门锁模拟数据
const lockMockData = [
    {
        id: 1,
        lockName: '101房门锁',
        lockId: 'LK-2024-0001',
        roomNumber: '101',
        gatewayName: '主网关-1楼',
        status: 'online',
        firmwareVersion: 'v3.2.1',
        batteryLevel: 85,
        createTime: '2024-01-15 11:30:00',
        updateTime: getCurrentTime()
    },
    {
        id: 2,
        lockName: '102房门锁',
        lockId: 'LK-2024-0002',
        roomNumber: '102',
        gatewayName: '主网关-1楼',
        status: 'online',
        firmwareVersion: 'v3.2.1',
        batteryLevel: 92,
        createTime: '2024-01-15 11:35:00',
        updateTime: getCurrentTime()
    },
    {
        id: 3,
        lockName: '201房门锁',
        lockId: 'LK-2024-0003',
        roomNumber: '201',
        gatewayName: '次网关-2楼',
        status: 'offline',
        firmwareVersion: 'v3.2.0',
        batteryLevel: 45,
        createTime: '2024-01-15 11:40:00',
        updateTime: getRandomTime()
    },
    {
        id: 4,
        lockName: '301房门锁',
        lockId: 'LK-2024-0004',
        roomNumber: '301',
        gatewayName: '网关-3楼',
        status: 'online',
        firmwareVersion: 'v3.2.1',
        batteryLevel: 15,
        createTime: '2024-01-15 11:45:00',
        updateTime: getCurrentTime()
    },
    {
        id: 5,
        lockName: '401房门锁',
        lockId: 'LK-2024-0005',
        roomNumber: '401',
        gatewayName: '网关-4楼',
        status: 'fault',
        firmwareVersion: 'v3.2.1',
        batteryLevel: 65,
        createTime: '2024-01-15 11:50:00',
        updateTime: getRandomTime()
    }
];
// 锁状态映射（模拟实时状态变化）
const lockStatusMap = {
    1: 'locked',
    2: 'locked',
    3: 'unlocked',
    4: 'locked',
    5: 'locked'
};
// 访问记录模拟数据
const accessLogMockData = [
    {
        id: 1,
        lockId: 1,
        lockName: '101房门锁',
        roomNumber: '101',
        operator: '管理员',
        unlockType: 'password',
        status: 'success',
        createTime: '2024-01-20 09:30:00',
        remark: '日常检查'
    },
    {
        id: 2,
        lockId: 1,
        lockName: '101房门锁',
        roomNumber: '101',
        operator: '用户A',
        unlockType: 'fingerprint',
        status: 'success',
        createTime: '2024-01-20 14:15:00',
        remark: '正常使用'
    },
    {
        id: 3,
        lockId: 2,
        lockName: '102房门锁',
        roomNumber: '102',
        operator: '用户B',
        unlockType: 'card',
        status: 'success',
        createTime: '2024-01-20 16:45:00',
        remark: '正常使用'
    },
    {
        id: 4,
        lockId: 1,
        lockName: '101房门锁',
        roomNumber: '101',
        operator: '管理员',
        unlockType: 'remote',
        status: 'success',
        createTime: '2024-01-20 19:20:00',
        remark: '远程协助'
    },
    {
        id: 5,
        lockId: 3,
        lockName: '201房门锁',
        roomNumber: '201',
        operator: '未知',
        unlockType: 'key',
        status: 'success',
        createTime: '2024-01-20 21:10:00',
        remark: '机械钥匙开锁'
    }
];
// 分页查询工具函数
function definePagination(list, current = 1, size = 10) {
    const total = list.length;
    const start = (current - 1) * size;
    const end = start + size;
    const records = list.slice(start, end);
    return {
        records,
        total,
        current,
        size
    };
}
// 房间管理 Mock 服务
export const RoomServiceMock = {
    // 获取房间列表
    async getRoomList(params) {
        await delay();
        let filteredRooms = [...roomMockData];
        // 按关键词搜索（房间号）
        if (params.keyword) {
            const keyword = params.keyword;
            filteredRooms = filteredRooms.filter((room) => room.number.includes(keyword));
        }
        // 按状态过滤
        if (params.status) {
            filteredRooms = filteredRooms.filter((room) => room.status === params.status);
        }
        // 按类型过滤
        if (params.type) {
            filteredRooms = filteredRooms.filter((room) => room.type === params.type);
        }
        // 分页
        return definePagination(filteredRooms, params.current, params.size);
    },
    // 创建房间
    async createRoom(data) {
        await delay();
        // 检查房间号是否已存在
        const existingRoom = roomMockData.find((room) => room.number === data.number);
        if (existingRoom) {
            throw new Error('房间号已存在');
        }
        // 创建新房间
        const newRoom = {
            ...data,
            id: generateId().toString(),
            createTime: getCurrentTime(),
            updateTime: getCurrentTime()
        };
        roomMockData.push(newRoom);
        return newRoom;
    },
    // 更新房间
    async updateRoom(id, data) {
        await delay();
        const roomIndex = roomMockData.findIndex((room) => room.id === id);
        if (roomIndex === -1) {
            throw new Error('房间不存在');
        }
        // 更新房间信息
        Object.assign(roomMockData[roomIndex], data);
        roomMockData[roomIndex].updateTime = getCurrentTime();
        return roomMockData[roomIndex];
    },
    // 删除房间
    async deleteRoom(id) {
        await delay();
        const roomIndex = roomMockData.findIndex((room) => room.id === id);
        if (roomIndex === -1) {
            throw new Error('房间不存在');
        }
        // 检查房间状态是否允许删除
        const room = roomMockData[roomIndex];
        if (room.status === 'occupied') {
            throw new Error('已入住房间不能删除');
        }
        roomMockData.splice(roomIndex, 1);
        return true;
    },
    // 更改房间状态
    async changeRoomStatus(id, status) {
        await delay();
        const room = roomMockData.find((room) => room.id === id);
        if (!room) {
            throw new Error('房间不存在');
        }
        // 检查状态变更的合理性
        if (status === 'occupied' && !room.checkInDate) {
            throw new Error('入住状态需要设置入住日期');
        }
        // 更新状态
        room.status = status;
        room.updateTime = getCurrentTime();
        // 如果从已入住变为其他状态，清除入住信息
        if (room.status !== 'occupied') {
            delete room.checkInDate;
            delete room.checkOutDate;
        }
        return room;
    },
    // 根据ID获取房间
    async getRoomById(id) {
        await delay();
        const room = roomMockData.find((room) => room.id === id);
        if (!room) {
            throw new Error('房间不存在');
        }
        return { ...room };
    }
};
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
// 网关管理 Mock 服务
export const GatewayServiceMock = {
    // 获取网关列表
    async getGatewayList(params) {
        await delay();
        let filteredGateways = [...gatewayMockData];
        // 按关键词搜索
        if (params.keyword) {
            filteredGateways = defineSearch(filteredGateways, params.keyword, [
                'gatewayName',
                'deviceId',
                'ip'
            ]);
        }
        // 按楼层过滤
        if (params.floor) {
            filteredGateways = filteredGateways.filter((gateway) => gateway.floor === Number(params.floor));
        }
        // 按状态过滤
        if (params.status) {
            filteredGateways = filteredGateways.filter((gateway) => gateway.status === params.status);
        }
        // 分页
        return definePagination(filteredGateways, params.current, params.size);
    },
    // 获取网关状态
    async getGatewayStatus(id) {
        await delay();
        const gateway = gatewayMockData.find((g) => g.id === id);
        if (!gateway) {
            throw new Error('网关不存在');
        }
        return {
            id: gateway.id,
            status: gateway.status,
            signalStrength: gateway.status === 'online' ? Math.floor(Math.random() * 40) + 60 : 0,
            cpuUsage: gateway.status === 'online' ? Math.floor(Math.random() * 30) + 5 : 0,
            memoryUsage: gateway.status === 'online' ? Math.floor(Math.random() * 40) + 10 : 0,
            connectedDevices: gateway.status === 'online' ? Math.floor(Math.random() * 10) + 1 : 0,
            lastOnlineTime: gateway.updateTime,
            networkSpeed: {
                upload: gateway.status === 'online' ? Math.floor(Math.random() * 100) + 10 : 0,
                download: gateway.status === 'online' ? Math.floor(Math.random() * 500) + 50 : 0
            }
        };
    },
    // 重启网关
    async restartGateway(id) {
        await delay(1000);
        const gateway = gatewayMockData.find((g) => g.id === id);
        if (!gateway) {
            throw new Error('网关不存在');
        }
        if (gateway.status === 'offline') {
            throw new Error('网关离线，无法重启');
        }
        // 模拟重启成功
        gateway.updateTime = getCurrentTime();
        gateway.status = 'online';
    },
    // 根据ID获取网关
    async getGatewayById(id) {
        await delay();
        const gateway = gatewayMockData.find((g) => g.id === id);
        if (!gateway) {
            throw new Error('网关不存在');
        }
        return { ...gateway };
    },
    // 更新网关信息
    async updateGateway(id, data) {
        await delay();
        const gateway = gatewayMockData.find((g) => g.id === id);
        if (!gateway) {
            throw new Error('网关不存在');
        }
        // 更新网关信息
        Object.assign(gateway, data);
        gateway.updateTime = getCurrentTime();
        return { ...gateway };
    }
};
// 设备管理 Mock 服务
export const DeviceServiceMock = {
    // 获取设备列表
    async getDeviceList(params) {
        await delay();
        let filteredDevices = [...deviceMockData];
        // 按关键词搜索
        if (params.keyword) {
            filteredDevices = defineSearch(filteredDevices, params.keyword, [
                'deviceName',
                'deviceId',
                'roomNumber'
            ]);
        }
        // 按设备类型过滤
        if (params.deviceType) {
            filteredDevices = filteredDevices.filter((device) => device.deviceType === params.deviceType);
        }
        // 按状态过滤
        if (params.status) {
            filteredDevices = filteredDevices.filter((device) => device.status === params.status);
        }
        // 分页
        return definePagination(filteredDevices, params.current, params.size);
    },
    // 获取设备状态
    async getDeviceStatus(id) {
        await delay();
        const device = deviceMockData.find((d) => d.id === id);
        if (!device) {
            throw new Error('设备不存在');
        }
        // 根据设备类型生成不同的状态信息
        const currentValue = device.deviceValue;
        let powerStatus = 'off';
        let errorCode;
        let errorMessage;
        if (device.status === 'fault') {
            errorCode = 'ERR_DEVICE';
            errorMessage = '设备故障，请联系管理员';
        }
        if (typeof device.deviceValue === 'object' && device.deviceValue !== null) {
            powerStatus = device.deviceValue.power ? 'on' : 'off';
        }
        return {
            id: device.id,
            status: device.status,
            powerStatus,
            currentValue,
            lastOperationTime: device.updateTime,
            errorCode,
            errorMessage
        };
    },
    // 控制设备
    async controlDevice(params) {
        await delay(500);
        const device = deviceMockData.find((d) => d.id === params.id);
        if (!device) {
            throw new Error('设备不存在');
        }
        if (device.status !== 'online') {
            throw new Error('设备离线，无法控制');
        }
        // 更新设备状态
        if (typeof device.deviceValue === 'object' && device.deviceValue !== null) {
            ;
            device.deviceValue.power = params.action === 'on';
        }
        device.updateTime = getCurrentTime();
    },
    // 根据ID获取设备
    async getDeviceById(id) {
        await delay();
        const device = deviceMockData.find((d) => d.id === id);
        if (!device) {
            throw new Error('设备不存在');
        }
        return { ...device };
    },
    // 批量控制设备
    async batchControlDevices(params) {
        await delay(800);
        for (const id of params.ids) {
            const device = deviceMockData.find((d) => d.id === id);
            if (device && device.status === 'online') {
                if (typeof device.deviceValue === 'object' && device.deviceValue !== null) {
                    ;
                    device.deviceValue.power = params.action === 'on';
                }
                device.updateTime = getCurrentTime();
            }
        }
    }
};
// 门锁管理 Mock 服务
export const LockServiceMock = {
    // 获取门锁列表
    async getLockList(params) {
        await delay();
        let filteredLocks = [...lockMockData];
        // 按关键词搜索
        if (params.keyword) {
            filteredLocks = defineSearch(filteredLocks, params.keyword, [
                'lockName',
                'lockId',
                'roomNumber'
            ]);
        }
        // 按状态过滤
        if (params.status) {
            filteredLocks = filteredLocks.filter((lock) => lock.status === params.status);
        }
        // 按锁状态过滤
        if (params.lockStatus) {
            filteredLocks = filteredLocks.filter((lock) => {
                const status = lockStatusMap[lock.id];
                return status === params.lockStatus;
            });
        }
        // 分页
        return definePagination(filteredLocks, params.current, params.size);
    },
    // 获取门锁状态
    async getLockStatus(id) {
        await delay();
        const lock = lockMockData.find((l) => l.id === id);
        if (!lock) {
            throw new Error('门锁不存在');
        }
        const status = lockStatusMap[id] || 'locked';
        let errorCode;
        let errorMessage;
        if (lock.status === 'fault') {
            errorCode = 'ERR_LOCK';
            errorMessage = '门锁故障，请联系管理员';
        }
        // 找到最近的开锁记录
        const latestLog = accessLogMockData
            .filter((log) => log.lockId === id && log.status === 'success')
            .sort((a, b) => new Date(b.createTime).getTime() - new Date(a.createTime).getTime())[0];
        return {
            id: lock.id,
            status: lock.status,
            lockStatus: status,
            lastUnlockTime: latestLog?.createTime || lock.updateTime,
            lastUnlockUser: latestLog?.operator,
            batteryLevel: lock.batteryLevel,
            errorCode,
            errorMessage
        };
    },
    // 远程开锁
    async unlockDoor(id) {
        await delay(1000);
        const lock = lockMockData.find((l) => l.id === id);
        if (!lock) {
            throw new Error('门锁不存在');
        }
        if (lock.status !== 'online') {
            throw new Error('门锁离线，无法远程开锁');
        }
        // 更新锁状态
        lockStatusMap[id] = 'unlocked';
        lock.updateTime = getCurrentTime();
        // 添加开锁记录
        accessLogMockData.unshift({
            id: generateId(),
            lockId: id,
            lockName: lock.lockName,
            roomNumber: lock.roomNumber,
            operator: '管理员',
            unlockType: 'remote',
            status: 'success',
            createTime: getCurrentTime(),
            remark: '远程开锁操作'
        });
        // 3秒后自动锁定
        setTimeout(() => {
            if (lockStatusMap[id] === 'unlocked') {
                lockStatusMap[id] = 'locked';
            }
        }, 3000);
    },
    // 根据ID获取门锁
    async getLockById(id) {
        await delay();
        const lock = lockMockData.find((l) => l.id === id);
        if (!lock) {
            throw new Error('门锁不存在');
        }
        return { ...lock };
    },
    // 获取访问记录
    async getAccessLogList(params) {
        await delay();
        let filteredLogs = [...accessLogMockData];
        // 按门锁ID过滤
        if (params.lockId) {
            filteredLogs = filteredLogs.filter((log) => log.lockId === params.lockId);
        }
        // 按关键词搜索
        if (params.keyword) {
            filteredLogs = defineSearch(filteredLogs, params.keyword, [
                'operator',
                'unlockType',
                'remark'
            ]);
        }
        // 按时间范围过滤
        if (params.startTime) {
            const startTime = params.startTime;
            filteredLogs = filteredLogs.filter((log) => new Date(log.createTime) >= new Date(startTime));
        }
        if (params.endTime) {
            const endTime = params.endTime;
            filteredLogs = filteredLogs.filter((log) => new Date(log.createTime) <= new Date(endTime));
        }
        // 按时间倒序排序
        filteredLogs.sort((a, b) => new Date(b.createTime).getTime() - new Date(a.createTime).getTime());
        // 分页
        return definePagination(filteredLogs, params.current, params.size);
    }
};
//# sourceMappingURL=room-service-mock.js.map