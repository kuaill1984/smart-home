// API响应类型
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// 分页参数
export interface PaginationParams {
  page?: number;
  pageSize?: number;
}

// 用户相关类型
export interface LoginRequest {
  username: string;
  password: string;
}

export interface CreateUserRequest {
  username: string;
  email: string;
  password: string;
  groupId?: string;
  projectId?: string;
}

export interface UpdateUserRequest {
  username?: string;
  email?: string;
  groupId?: string | null;
  projectId?: string | null;
}

// 集团相关类型
export interface CreateGroupRequest {
  name: string;
  description?: string;
  adminId: string;
}

export interface UpdateGroupRequest {
  name?: string;
  description?: string;
  adminId?: string;
}

// 项目相关类型
export interface CreateProjectRequest {
  name: string;
  description?: string;
  groupId: string;
  address?: string;
}

export interface UpdateProjectRequest {
  name?: string;
  description?: string;
  address?: string;
}

// 房间相关类型
export interface CreateRoomRequest {
  name: string;
  number: string;
  floor: number;
  projectId: string;
  type?: string;
}

export interface UpdateRoomRequest {
  name?: string;
  number?: string;
  floor?: number;
  type?: string;
}

// 设备相关类型
export interface CreateDeviceRequest {
  name: string;
  type: string;
  subtype?: string;
  protocol?: string;
  roomId: string;
  parentDeviceId?: string;
  config?: any;
}

export interface UpdateDeviceRequest {
  name?: string;
  subtype?: string;
  roomId?: string;
  parentDeviceId?: string;
  config?: any;
  status?: string;
  state?: any;
}

export interface DeviceCommand {
  deviceId: string;
  action: string;
  params: any;
}

// 用户角色相关类型
export interface CreateUserRoleRequest {
  userId: string;
  groupId: string;
  projectId?: string | null;
  role: string;
}

export interface UpdateUserRoleRequest {
  role: string;
}
