/**
 * namespace: Api
 *
 * 所有接口相关类型定义
 * 在.vue文件使用会报错，需要在 eslint.config.mjs 中配置 globals: { Api: 'readonly' }
 */
declare namespace Api {
  /** 基础类型 */
  namespace Http {
    /** 基础响应 */
    interface BaseResponse<T = any> {
      // 状态码
      code: number
      // 消息
      msg: string
      // 数据
      data: T
    }
  }

  /** 通用类型 */
  namespace Common {
    /** 分页参数 */
    interface PaginatingParams {
      /** 当前页码 */
      current: number
      /** 每页条数 */
      size: number
      /** 总条数 */
      total: number
    }

    /** 通用搜索参数 */
    type PaginatingSearchParams = Pick<PaginatingParams, 'current' | 'size'>

    /** 启用状态 */
    type EnableStatus = '1' | '2'
  }

  /** 认证类型 */
  namespace Auth {
    /** 登录参数 */
    interface LoginParams {
      username: string
      password: string
    }

    /** 登录响应 */
    interface LoginResponse {
      token: string
      refreshToken: string
    }
  }

  /** 用户类型 */
  namespace User {
    /** 用户信息 */
    interface UserInfo {
      userId: number
      userName: string
      roles: string[]
      buttons: string[]
      avatar?: string
      email?: string
      phone?: string
    }

    /** 用户列表数据 */
    interface UserListData {
      records: UserListItem[]
      current: number
      size: number
      total: number
    }

    /** 用户列表项 */
    interface UserListItem {
      id: number
      avatar: string
      createBy: string
      createTime: string
      updateBy: string
      updateTime: string
      status: '1' | '2' | '3' | '4' // 1: 在线 2: 离线 3: 异常 4: 注销
      userName: string
      userGender: string
      nickName: string
      userPhone: string
      userEmail: string
      userRoles: string[]
    }
  }

  /** 房间类型 */
  namespace Room {
    /** 房间信息 */
    interface RoomInfo {
      id: number
      roomNumber: string
      roomType: string
      status: '1' | '2' | '3' | '4' // 1: 空闲 2: 入住 3: 维修 4: 打扫中
      勿扰?: boolean
      插卡?: boolean
      createTime: string
      updateTime: string
    }

    /** 房间列表数据 */
    interface RoomListData {
      records: RoomInfo[]
      current: number
      size: number
      total: number
    }

    /** 房间状态变更参数 */
    interface ChangeRoomStatusParams {
      id: number
      status: '1' | '2' | '3' | '4'
    }

    /** 更新房间参数 */
    interface UpdateRoomParams {
      id: number
      roomType?: string
      status?: '1' | '2' | '3' | '4'
      勿扰?: boolean
      插卡?: boolean
    }

    /** 创建房间参数 */
    interface CreateRoomParams {
      roomNumber: string
      roomType: string
      status: '1' | '2' | '3' | '4'
    }

    /** 网关信息 */
    interface GatewayInfo {
      id: number
      gatewayName: string
      gatewayId: string
      roomNumber: string
      status: string
      firmwareVersion: string
      createTime: string
      updateTime: string
    }

    /** 网关状态 */
    interface GatewayStatus {
      id: number
      status: string
      connectionStatus: string
      lastOnlineTime: string
      errorCode?: string
      errorMessage?: string
    }

    /** 设备信息 */
    interface DeviceInfo {
      id: number
      deviceName: string
      deviceType: string
      deviceId: string
      roomNumber: string
      gatewayName: string
      status: string
      firmwareVersion: string
      createTime: string
      updateTime: string
      deviceValue?: any
      gatewayId: number
      roomId: number
    }

    /** 设备状态 */
    interface DeviceStatus {
      id: number
      status: string
      powerStatus: 'on' | 'off'
      currentValue: any
      lastOperationTime: string
      errorCode?: string
      errorMessage?: string
    }

    /** 门锁信息 */
    interface LockInfo {
      id: number
      lockName: string
      lockId: string
      roomNumber: string
      gatewayName: string
      status: string
      firmwareVersion: string
      batteryLevel: number
      createTime: string
      updateTime: string
      roomId: number
      gatewayId: number
    }

    /** 门锁状态 */
    interface LockStatus {
      id: number
      status: string
      lockStatus: string
      lastUnlockTime: string
      lastUnlockUser?: string
      batteryLevel: number
      errorCode?: string
      errorMessage?: string
    }
  }
}
