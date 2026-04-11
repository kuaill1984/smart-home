import { GatewayServiceMock, DeviceServiceMock, LockServiceMock, RoomServiceMock } from '../mock/room-service-mock';
/**
 * 网关服务类（Mock版本）
 * 提供网关相关的模拟API操作
 */
export class GatewayService {
    /**
     * 获取网关列表
     * @param params 分页搜索参数
     * @returns 网关列表数据
     */
    static getGatewayList(params) {
        return GatewayServiceMock.getGatewayList({
            current: params?.current || 1,
            size: params?.size || 10,
            keyword: params?.keyword,
            floor: params?.floor,
            status: params?.status
        });
    }
    /**
     * 获取网关状态
     * @param id 网关ID
     * @returns 网关状态信息
     */
    static getGatewayStatus(id) {
        return GatewayServiceMock.getGatewayStatus(id);
    }
    /**
     * 重启网关
     * @param id 网关ID
     * @returns 操作结果
     */
    static restartGateway(id) {
        return GatewayServiceMock.restartGateway(id).then(() => true);
    }
}
/**
 * 设备服务类（Mock版本）
 * 提供设备相关的模拟API操作
 */
export class DeviceService {
    /**
     * 获取设备列表
     * @param params 分页搜索参数
     * @returns 设备列表数据
     */
    static getDeviceList(params) {
        return DeviceServiceMock.getDeviceList({
            current: params?.current || 1,
            size: params?.size || 10,
            keyword: params?.keyword,
            roomId: params?.roomId,
            deviceType: params?.deviceType,
            status: params?.status
        });
    }
    /**
     * 获取设备状态
     * @param id 设备ID
     * @returns 设备状态信息
     */
    static getDeviceStatus(id) {
        return DeviceServiceMock.getDeviceStatus(id);
    }
    /**
     * 控制设备
     * @param params 设备控制参数
     * @returns 操作结果
     */
    static controlDevice(params) {
        return DeviceServiceMock.controlDevice(params).then(() => true);
    }
}
/**
 * 门锁服务类（Mock版本）
 * 提供门锁相关的模拟API操作
 */
export class LockService {
    /**
     * 获取门锁列表
     * @param params 分页搜索参数
     * @returns 门锁列表数据
     */
    static getLockList(params) {
        return LockServiceMock.getLockList({
            current: params?.current || 1,
            size: params?.size || 10,
            keyword: params?.keyword,
            roomId: params.roomId,
            status: params.status,
            lockStatus: params.lockStatus
        });
    }
    /**
     * 获取门锁状态
     * @param id 门锁ID
     * @returns 门锁状态信息
     */
    static getLockStatus(id) {
        return LockServiceMock.getLockStatus(id);
    }
    /**
     * 远程开锁
     * @param id 门锁ID
     * @returns 操作结果
     */
    static unlockDoor(id) {
        return LockServiceMock.unlockDoor(id).then(() => true);
    }
}
/**
 * 房间服务类（Mock版本）
 * 提供房间相关的模拟API操作
 */
export class RoomService {
    /**
     * 获取房间列表
     * @param params 分页搜索参数
     * @returns 房间列表数据
     */
    static getRoomList(params) {
        return RoomServiceMock.getRoomList({
            current: params?.current || 1,
            size: params?.size || 10,
            keyword: params?.keyword,
            status: params?.status,
            type: params?.type
        });
    }
    /**
     * 创建房间
     * @param data 房间信息
     * @returns 创建的房间信息
     */
    static createRoom(data) {
        return RoomServiceMock.createRoom(data);
    }
    /**
     * 更新房间
     * @param id 房间ID
     * @param data 房间信息
     * @returns 更新后的房间信息
     */
    static updateRoom(id, data) {
        return RoomServiceMock.updateRoom(id, data);
    }
    /**
     * 删除房间
     * @param id 房间ID
     * @returns 操作结果
     */
    static deleteRoom(id) {
        return RoomServiceMock.deleteRoom(id);
    }
    /**
     * 根据ID获取房间
     * @param id 房间ID
     * @returns 房间详细信息
     */
    static getRoomById(id) {
        return RoomServiceMock.getRoomById(id);
    }
    /**
     * 更改房间状态
     * @param id 房间ID
     * @param status 新状态
     * @returns 更新后的房间信息
     */
    static changeRoomStatus(id, status) {
        return RoomServiceMock.changeRoomStatus(id, status);
    }
}
//# sourceMappingURL=mock-roomapi.js.map