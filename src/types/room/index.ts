/**
 * 房间相关类型定义
 */

// 房间状态类型
export type RoomStatus =
  | 'free'
  | 'occupied'
  | 'maintenance'
  | 'cleaning'
  | 'doNotDisturb'
  | 'booked' // 已出租但未办理入住

// 房间信息类型
export interface RoomInfo {
  id: number
  roomNumber: string
  roomType: string
  floor: number
  price: number
  status: RoomStatus
  isCardInserted: boolean
  guestName?: string
  guestPhone?: string
  checkInTime?: string
  checkOutTime?: string
  remark?: string
  createTime: string
  updateTime: string
}

// 房间列表数据类型
export interface RoomListData {
  records: RoomInfo[]
  current: number
  size: number
  total: number
}

// 改变房间状态参数类型
export interface ChangeRoomStatusParams {
  id: number
  status: RoomStatus
}

// 更新房间参数类型
export interface UpdateRoomParams {
  id: number
  roomNumber?: string
  roomType?: string
  floor?: number
  price?: number
  remark?: string
}

// 创建房间参数类型
export interface CreateRoomParams {
  roomNumber: string
  roomType: string
  floor: number
  price: number
  remark?: string
}

// 网关信息类型
export interface GatewayInfo {
  id: number
  gatewayName: string
  deviceId: string
  ip: string
  port: number
  floor: number
  status: 'online' | 'offline' | 'fault'
  firmwareVersion: string
  createTime: string
  updateTime: string
  roomId?: number
  roomNumber?: string
}

// 网关状态类型
export interface GatewayStatus {
  id: number
  status: 'online' | 'offline' | 'fault'
  lastOnlineTime: string
  signalStrength: number
  cpuUsage: number
  memoryUsage: number
  networkSpeed: {
    upload: number
    download: number
  }
  connectedDevices: number
}

// 设备信息类型
export interface DeviceInfo {
  id: number
  deviceName: string
  deviceType: string
  deviceId: string
  gatewayId: number
  gatewayName?: string
  roomId: number
  roomNumber?: string
  status: 'online' | 'offline' | 'fault'
  firmwareVersion: string
  createTime: string
  updateTime: string
}

// 设备状态类型
export interface DeviceStatus {
  id: number
  status: 'online' | 'offline' | 'fault'
  powerStatus: 'on' | 'off'
  currentValue?: number
  lastOperationTime: string
  errorCode?: string
  errorMessage?: string
}

// 门锁信息类型
export interface LockInfo {
  id: number
  lockName: string
  lockId: string
  roomId: number
  roomNumber?: string
  gatewayId: number
  gatewayName?: string
  status: 'online' | 'offline' | 'fault'
  batteryLevel: number
  firmwareVersion: string
  createTime: string
  updateTime: string
  // 额外属性
  floor?: number
  lockStatus?: 'normal' | 'fault' | 'warning'
  doorStatus?: 'open' | 'close'
  lastOperationTime?: string
  macAddress?: string
}

// 门锁操作记录类型
export interface LockOperationRecord {
  id: number
  lockId: number
  operationType: 'unlock' | 'lock' | 'reset'
  operator: string
  operationTime: string
  result: 'success' | 'fail'
  remark?: string
}

// 门锁状态类型
export interface LockStatus {
  id: number
  status: 'online' | 'offline' | 'fault'
  lockStatus: 'locked' | 'unlocked'
  batteryLevel: number
  lastUnlockTime: string
  lastUnlockUser?: string
  errorCode?: string
  errorMessage?: string
}
