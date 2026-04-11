import request from '@/utils/http';
/**
 * 房间服务类
 * 提供房间相关的API操作
 */
export class RoomService {
    /**
     * 获取房间列表
     * @param params 分页搜索参数
     * @returns 房间列表数据
     */
    static getRoomList(params) {
        return request.get({
            url: '/room/list',
            params
        });
    }
    /**
     * 改变房间状态
     * @param params 房间状态变更参数
     * @returns 操作结果
     */
    static changeRoomStatus(params) {
        return request.post({
            url: '/room/status',
            params
        });
    }
    /**
     * 更新房间信息
     * @param params 更新房间参数
     * @returns 操作结果
     */
    static updateRoom(params) {
        return request.put({
            url: '/room/update',
            params
        });
    }
    /**
     * 创建房间
     * @param params 创建房间参数
     * @returns 操作结果
     */
    static createRoom(params) {
        return request.post({
            url: '/room/create',
            params
        });
    }
    /**
     * 获取房间状态统计
     * @returns 房间状态统计数据
     */
    static getRoomStatusCount() {
        return request.get({
            url: '/room/status/count'
        });
    }
}
/**
 * 网关服务类
 * 提供网关相关的API操作
 */
export class GatewayService {
    /**
     * 获取网关列表
     * @param params 分页搜索参数
     * @returns 网关列表数据
     */
    static getGatewayList(params) {
        return request.get({
            url: '/gateway/list',
            params
        });
    }
    /**
     * 获取网关状态
     * @param id 网关ID
     * @returns 网关状态信息
     */
    static getGatewayStatus(id) {
        return request.get({
            url: `/gateway/status/${id}`
        });
    }
    /**
     * 重启网关
     * @param id 网关ID
     * @returns 操作结果
     */
    static restartGateway(id) {
        return request.post({
            url: '/gateway/restart',
            params: { id }
        });
    }
}
/**
 * 设备服务类
 * 提供设备相关的API操作
 */
export class DeviceService {
    /**
     * 获取设备列表
     * @param params 分页搜索参数
     * @returns 设备列表数据
     */
    static getDeviceList(params) {
        return request.get({
            url: '/device/list',
            params
        });
    }
    /**
     * 获取设备状态
     * @param id 设备ID
     * @returns 设备状态信息
     */
    static getDeviceStatus(id) {
        return request.get({
            url: `/device/status/${id}`
        });
    }
    /**
     * 控制设备
     * @param params 设备控制参数
     * @returns 操作结果
     */
    static controlDevice(params) {
        return request.post({
            url: '/device/control',
            params
        });
    }
}
/**
 * 门锁服务类
 * 提供门锁相关的API操作
 */
export class LockService {
    /**
     * 获取门锁列表
     * @param params 分页搜索参数
     * @returns 门锁列表数据
     */
    static getLockList(params) {
        return request.get({
            url: '/lock/list',
            params
        });
    }
    /**
     * 获取门锁状态
     * @param id 门锁ID
     * @returns 门锁状态信息
     */
    static getLockStatus(id) {
        return request.get({
            url: `/lock/status/${id}`
        });
    }
    /**
     * 远程开锁
     * @param id 门锁ID
     * @returns 操作结果
     */
    static unlockDoor(id) {
        return request.post({
            url: '/lock/unlock',
            params: { id }
        });
    }
}
//# sourceMappingURL=roomapi.js.map