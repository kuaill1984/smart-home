import request from '@/utils/http'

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
  static getRoomList(params: Api.Common.PaginatingSearchParams) {
    return request.get<Api.Room.RoomListData>({
      url: '/room/list',
      params
    })
  }

  /**
   * 改变房间状态
   * @param params 房间状态变更参数
   * @returns 操作结果
   */
  static changeRoomStatus(params: Api.Room.ChangeRoomStatusParams) {
    const { id, status } = params;
    return request.put<boolean>({
      url: `/room/${id}/status`,
      data: { status }
    })
  }

  /**
   * 更新房间信息
   * @param params 更新房间参数
   * @returns 操作结果
   */
  static updateRoom(params: Api.Room.UpdateRoomParams) {
    const { id, ...updateData } = params;
    return request.put<boolean>({
      url: `/room/${id}`,
      data: updateData
    })
  }

  /**
   * 创建房间
   * @param params 创建房间参数
   * @returns 操作结果
   */
  static createRoom(params: Api.Room.CreateRoomParams) {
    return request.post<boolean>({
      url: '/room/create',
      params
    })
  }

  /**
   * 获取房间状态统计
   * @returns 房间状态统计数据
   */
  static getRoomStatusCount() {
    return request.get<{
      free: number
      occupied: number
      maintenance: number
      cleaning: number
      doNotDisturb: number
      cardInserted: number
    }>({
      url: '/room/status/count'
    })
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
  static getGatewayList(params: Api.Common.PaginatingSearchParams) {
    return request.get<{
      records: Api.Room.GatewayInfo[]
      current: number
      size: number
      total: number
    }>({
      url: '/gateway/list',
      params
    })
  }

  /**
   * 获取网关状态
   * @param id 网关ID
   * @returns 网关状态信息
   */
  static getGatewayStatus(id: number) {
    return request.get<Api.Room.GatewayStatus>({
      url: `/gateway/status/${id}`
    })
  }

  /**
   * 重启网关
   * @param id 网关ID
   * @returns 操作结果
   */
  static restartGateway(id: number) {
    return request.post<boolean>({
      url: '/gateway/restart',
      params: { id }
    })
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
  static getDeviceList(params: Api.Common.PaginatingSearchParams) {
    return request.get<{
      records: Api.Room.DeviceInfo[]
      current: number
      size: number
      total: number
    }>({
      url: '/device/list',
      params
    })
  }

  /**
   * 获取设备状态
   * @param id 设备ID
   * @returns 设备状态信息
   */
  static getDeviceStatus(id: number) {
    return request.get<Api.Room.DeviceStatus>({
      url: `/device/status/${id}`
    })
  }

  /**
   * 控制设备
   * @param params 设备控制参数
   * @returns 操作结果
   */
  static controlDevice(params: {
    id: number
    action: 'on' | 'off'
  }) {
    return request.post<boolean>({
      url: '/device/control',
      params
    })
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
  static getLockList(params: Api.Common.PaginatingSearchParams) {
    return request.get<{
      records: Api.Room.LockInfo[]
      current: number
      size: number
      total: number
    }>({
      url: '/lock/list',
      params
    })
  }

  /**
   * 获取门锁状态
   * @param id 门锁ID
   * @returns 门锁状态信息
   */
  static getLockStatus(id: number) {
    return request.get<Api.Room.LockStatus>({
      url: `/lock/status/${id}`
    })
  }

  /**
   * 远程开锁
   * @param id 门锁ID
   * @returns 操作结果
   */
  static unlockDoor(id: number) {
    return request.post<boolean>({
      url: '/lock/unlock',
      params: { id }
    })
  }
}