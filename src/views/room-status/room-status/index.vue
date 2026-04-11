<template>
  <div class="room-status-container">
    <div class="dashboard-overview">
      <div class="overview-card">
        <div class="overview-content">
          <div class="overview-title">空闲</div>
          <div class="overview-value">{{ totalRooms }}</div>
        </div>
      </div>

      <!-- 出租统计卡片 -->
      <div class="overview-card">
        <div class="overview-content">
          <div class="overview-title">出租</div>
          <div class="overview-value">{{ bookedRooms }}</div>
        </div>
      </div>
      <div class="overview-card">
        <div class="overview-content">
          <div class="overview-title">入住</div>
          <div class="overview-value">{{ occupiedRooms }}</div>
        </div>
      </div>
      <div class="overview-card">
        <div class="overview-content">
          <div class="overview-title">求救</div>
          <div class="overview-value">{{ emptyRooms }}</div>
        </div>
      </div>
      <div class="overview-card">
        <div class="overview-content">
          <div class="overview-title">插卡</div>
          <div class="overview-value">{{ maintenanceRooms }}</div>
        </div>
      </div>
      <div class="overview-card">
        <div class="overview-content">
          <div class="overview-title">开门</div>
          <div class="overview-value">{{ abnormalDoorRooms }}</div>
        </div>
      </div>
      <div class="overview-card">
        <div class="overview-content">
          <div class="overview-title">清理</div>
          <div class="overview-value">{{ faultDeviceRooms }}</div>
        </div>
      </div>

      <!-- 新增统计卡片 -->
      <div class="overview-card">
        <div class="overview-content">
          <div class="overview-title">勿扰</div>
          <div class="overview-value">{{ doNotDisturbRooms }}</div>
        </div>
      </div>
      <div class="overview-card">
        <div class="overview-content">
          <div class="overview-title">维修</div>
          <div class="overview-value">{{ repairRooms }}</div>
        </div>
      </div>
      <div class="overview-card">
        <div class="overview-content">
          <div class="overview-title">离线</div>
          <div class="overview-value">{{ offlineRooms }}</div>
        </div>
      </div>
    </div>

    <div class="room-status-tabs">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="" name="all">
          <div class="room-list">
            <div
              v-for="room in roomList"
              :key="room.roomNumber"
              class="room-card"
              :class="{
                'room-occupied': room.status === 'occupied',
                'room-empty': room.status === 'free',
                'room-maintenance': room.status === 'maintenance'
              }"
              @click="handleRoomClick(room)"
            >
              <div class="room-header">
                <div class="room-number">{{ room.roomNumber }}</div>
                <div class="room-type">{{ room.roomType }}</div>
              </div>
              <div class="room-info">
                <div class="room-status">
                  <el-tag :type="getStatusType(room.status)">
                    {{ getStatusText(room.status) }}
                  </el-tag>
                  <el-tag size="small" :type="room.isCardInserted ? 'success' : 'info'">
                    {{ room.isCardInserted ? '已插卡' : '未插卡' }}
                  </el-tag>
                </div>
              </div>
              <!-- 房间异常显示已禁用 -->
              <div class="room-alarms" v-if="false">
                <ElIcon v-if="room.doorAbnormal" class="room-alarm-door" title="门状态异常"
                  ><Warning
                /></ElIcon>
                <ElIcon v-if="room.deviceFault" class="room-alarm-device" title="设备故障"
                  ><Warning
                /></ElIcon>
              </div>
              <div class="service-icons">
                <!-- 清理服务 -->
                <ElIcon
                  class="service-icon service-clean"
                  :class="{ active: room.status === 'occupied' && !room.isCardInserted }"
                  title="需要清理"
                  ><Search
                /></ElIcon>
                <!-- 勿扰服务 -->
                <ElIcon
                  class="service-icon service-dnd"
                  :class="{
                    active: room.alerts && room.alerts.some((alert) => alert.includes('勿扰'))
                  }"
                  title="请勿打扰"
                  ><Key
                /></ElIcon>
                <!-- 退房服务 -->
                <ElIcon
                  class="service-icon service-checkout"
                  :class="{ active: room.status === 'occupied' }"
                  title="需要退房"
                  ><Suitcase
                /></ElIcon>
                <!-- SOS服务 -->
                <ElIcon
                  class="service-icon service-sos"
                  :class="{
                    active:
                      room.alerts &&
                      room.alerts.some((alert) => alert.includes('SOS') || alert.includes('求救'))
                  }"
                  title="紧急求救"
                  ><Warning
                /></ElIcon>
                <!-- 开门服务 -->
                <ElIcon
                  class="service-icon service-open-door"
                  :class="{ active: room.doorAbnormal }"
                  title="门未正常关闭"
                  ><Open
                /></ElIcon>
                <!-- 维修服务 -->
                <ElIcon
                  class="service-icon service-repair"
                  :class="{ active: room.status === 'maintenance' || room.deviceFault }"
                  title="需要维修"
                  ><Tools
                /></ElIcon>
              </div>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 房间详情对话框 -->
    <el-dialog
      v-model="roomDetailVisible"
      :title="`房间 ${selectedRoom?.roomNumber} 详情`"
      width="800px"
      :style="{ 'max-width': '90vw', 'max-height': '90vh' }"
      class="custom-dialog"
    >
      <div class="room-detail" v-if="selectedRoom">
        <div class="detail-section">
          <h3>基本信息</h3>
          <div class="detail-row">
            <div class="detail-item">
              <span class="detail-label">房间号:</span>
              <span class="detail-value">{{ selectedRoom.roomNumber }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">楼层:</span>
              <span class="detail-value">{{ selectedRoom.floor }}楼</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">房型:</span>
              <span class="detail-value">{{ selectedRoom.roomType }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">房间状态:</span>
              <el-tag :type="getStatusType(selectedRoom.status)">
                {{ getStatusText(selectedRoom.status) }}
              </el-tag>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <h3>入住信息</h3>
          <div class="detail-row">
            <div class="detail-item">
              <span class="detail-label">客人姓名:</span>
              <el-input
                v-model="guestInfo.guestName"
                placeholder="请输入客人姓名"
                style="width: 200px"
              />
            </div>
            <div class="detail-item">
              <span class="detail-label">性别:</span>
              <el-select v-model="guestInfo.gender" placeholder="请选择性别" style="width: 200px">
                <el-option label="男" value="male" />
                <el-option label="女" value="female" />
              </el-select>
            </div>
          </div>
          <div class="detail-row">
            <div class="detail-item">
              <span class="detail-label">身份证号:</span>
              <el-input
                v-model="guestInfo.idCard"
                placeholder="请输入身份证号"
                style="width: 200px"
              />
            </div>
            <div class="detail-item">
              <span class="detail-label">入住天数:</span>
              <el-input-number
                v-model="guestInfo.stayDays"
                :min="1"
                :precision="0"
                placeholder="请输入入住天数"
                style="width: 200px"
              />
            </div>
          </div>
          <div class="detail-row">
            <div class="detail-item">
              <span class="detail-label">入住时间:</span>
              <el-date-picker
                v-model="guestInfo.checkInTime"
                type="datetime"
                placeholder="选择入住时间"
                style="width: 200px"
              />
            </div>
            <div class="detail-item">
              <span class="detail-label">预计退房:</span>
              <el-date-picker
                v-model="guestInfo.expectedCheckOutTime"
                type="datetime"
                placeholder="选择预计退房时间"
                style="width: 200px"
                readonly
              />
            </div>
          </div>
          <div class="detail-row">
            <div class="detail-item">
              <span class="detail-label">取电卡号:</span>
              <el-input
                v-model="guestInfo.cardNumber"
                placeholder="请输入取电卡号"
                style="width: 200px"
              />
            </div>
            <div class="detail-item">
              <span class="detail-label">取电卡类型:</span>
              <el-select
                v-model="guestInfo.cardType"
                placeholder="请选择卡类型"
                style="width: 200px"
              >
                <el-option label="客人卡" value="guest" />
                <el-option label="总控卡" value="master" />
                <el-option label="楼层卡" value="floor" />
                <el-option label="清洁卡" value="clean" />
                <el-option label="维修卡" value="repair" />
              </el-select>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <h3>设备状态</h3>
          <div class="device-status-list">
            <div class="device-item">
              <span class="device-name">门锁:</span>
              <el-tag :type="selectedRoom.lockStatus === 'normal' ? 'success' : 'danger'">
                {{ selectedRoom.lockStatus === 'normal' ? '正常' : '故障' }}
              </el-tag>
            </div>
            <div class="device-item">
              <span class="device-name">网关:</span>
              <el-tag :type="selectedRoom.gatewayStatus === 'online' ? 'success' : 'danger'">
                {{ selectedRoom.gatewayStatus === 'online' ? '在线' : '离线' }}
              </el-tag>
            </div>
            <div class="device-item">
              <span class="device-name">灯光:</span>
              <el-tag :type="selectedRoom.lightStatus === 'on' ? 'success' : 'info'">
                {{ selectedRoom.lightStatus === 'on' ? '开启' : '关闭' }}
              </el-tag>
            </div>
            <div class="device-item">
              <span class="device-name">空调:</span>
              <el-tag :type="selectedRoom.acStatus === 'on' ? 'success' : 'info'">
                {{ selectedRoom.acStatus === 'on' ? '开启' : '关闭' }}
              </el-tag>
              <span v-if="selectedRoom.acStatus === 'on'" class="device-detail">
                {{ selectedRoom.acTemperature }}°C
              </span>
            </div>
          </div>
        </div>

        <div class="detail-section" v-if="selectedRoom.alerts.length > 0">
          <h3>异常提醒</h3>
          <div class="alert-list">
            <div v-for="(alert, index) in selectedRoom.alerts" :key="index" class="alert-item">
              <i class="el-icon-warning-outline alert-icon"></i>
              <span class="alert-content">{{ alert }}</span>
              <span class="alert-time">{{ alertTime }}</span>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="roomDetailVisible = false">关闭</el-button>
          <el-button v-if="selectedRoom?.status === 'free'" type="primary" @click="handleCheckin"
            >入住</el-button
          >
          <el-button
            v-if="selectedRoom?.status === 'occupied'"
            type="primary"
            @click="handleCheckout"
            >退房</el-button
          >
          <el-button
            v-if="selectedRoom?.status === 'free'"
            type="warning"
            @click="handleBookRoom(selectedRoom)"
            >出租</el-button
          >
          <el-button
            v-if="selectedRoom?.status === 'booked'"
            type="danger"
            @click="handleCancelBooking(selectedRoom)"
            >退租</el-button
          >
          <el-button
            v-if="selectedRoom?.status === 'occupied'"
            type="warning"
            @click="handleIssueCard"
            >发卡</el-button
          >
          <el-button
            v-if="selectedRoom?.status === 'occupied'"
            type="danger"
            @click="handleReturnCard"
            >读卡</el-button
          >
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed, onMounted, onActivated, watch } from 'vue'
import { ElMessage, ElTag, ElMessageBox, ElIcon } from 'element-plus'
import { Tools, Open, Warning, Key, Search, Suitcase } from '@element-plus/icons-vue'
import type { RoomStatus } from '../../../types/room'
import { RoomService } from '@/api/roomapi';
import request from '@/utils/http';
  // 房间信息类型已经在组件内定义为RoomDisplayInfo

  // 定义组件中使用的完整房间信息类型
  export interface RoomDisplayInfo {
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
    cardNumber?: string
    cardType?: string

    // 组件中额外使用的属性
    stayDays?: number
    expectedCheckoutTime?: string
    lockStatus: 'normal' | 'fault'
    gatewayStatus: 'online' | 'offline'
    lightStatus: 'on' | 'off'
    acStatus: 'on' | 'off'
    acTemperature?: number
    doorAbnormal: boolean
    deviceFault: boolean
    alerts: string[]
  }

  // 房间列表数据
  const roomList = ref<RoomDisplayInfo[]>([])
  const route = useRoute()
  const loading = ref(false)
  const activeTab = ref('all')
  const roomDetailVisible = ref(false)
  const selectedRoom = ref<RoomDisplayInfo | null>(null)
  const alertTime = ref('')
  // 客人信息表单
  const guestInfo = ref<{
    guestName: string
    gender: string
    idCard: string
    checkInTime: Date
    expectedCheckOutTime: Date
    stayDays: number
    cardNumber: string
    cardType: string
  }>({
    guestName: '',
    gender: 'male',
    idCard: '',
    checkInTime: new Date(),
    expectedCheckOutTime: new Date(),
    stayDays: 1,
    cardNumber: '',
    cardType: 'guest'
  })

  // 使用API获取房间数据，不再使用模拟数据

  // 统计数据
  const totalRooms = computed(() => roomList.value.length)
  const occupiedRooms = computed(() => roomList.value.filter((r) => r.status === 'occupied').length)
  const emptyRooms = computed(() => roomList.value.filter((r) => r.status === 'free').length)
  const maintenanceRooms = computed(
    () => roomList.value.filter((r) => r.status === 'maintenance').length
  )
  const abnormalDoorRooms = computed(() => roomList.value.filter((r) => r.doorAbnormal).length)
  const faultDeviceRooms = computed(() => roomList.value.filter((r) => r.deviceFault).length)

  // 新增统计数据
  // 注意：当前数据中没有明确的'勿扰'状态，这里使用alerts包含'勿扰'关键词来模拟
  const doNotDisturbRooms = computed(
    () => roomList.value.filter((r) => r.alerts.some((alert) => alert.includes('勿扰'))).length
  )
  // 维修房间（与原有的maintenanceRooms重复，这里保留用于显示）
  const repairRooms = computed(() => maintenanceRooms.value)
  // 离线房间（网关离线）
  const offlineRooms = computed(
    () => roomList.value.filter((r) => r.gatewayStatus === 'offline').length
  )

  // 已出租但未办理入住的房间
  const bookedRooms = computed(() => roomList.value.filter((r) => r.status === 'booked').length)

  // 获取状态文本
  const getStatusText = (status: string) => {
    const statusMap: Record<string, string> = {
      occupied: '入住',
      free: '空房',
      maintenance: '维修',
      booked: '已出租'
    }
    return statusMap[status] || status
  }

  // 获取状态标签类型
  const getStatusType = (status: string) => {
    const typeMap: Record<string, 'success' | 'warning' | 'danger' | 'info'> = {
      occupied: 'success',
      free: 'info',
      maintenance: 'danger',
      booked: 'warning'
    }
    return typeMap[status] || 'info'
  }

  // 处理房间出租
  const handleBookRoom = (room: RoomDisplayInfo) => {
    ElMessageBox.confirm('确认要出租该房间吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'primary'
    })
      .then(() => {
        try {
          loading.value = true
          // 模拟出租操作
          setTimeout(() => {
            const index = roomList.value.findIndex((r) => r.id === room.id)
            if (index !== -1) {
              roomList.value[index] = {
                ...roomList.value[index],
                status: 'booked'
              }
            }
            ElMessage.success(`房间 ${room.roomNumber} 出租成功`)
            roomDetailVisible.value = false
            loading.value = false
          }, 500)
        } catch (error) {
          console.error('出租失败:', error)
          ElMessage.error('出租失败，请稍后重试')
          loading.value = false
        }
      })
      .catch(() => {
        // 用户取消操作
      })
  }

  // 处理房间退租
  const handleCancelBooking = (room: RoomDisplayInfo) => {
    ElMessageBox.confirm('确认要取消该房间的出租吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
      .then(() => {
        try {
          loading.value = true
          // 模拟退租操作
          setTimeout(() => {
            const index = roomList.value.findIndex((r) => r.id === room.id)
            if (index !== -1) {
              roomList.value[index] = {
                ...roomList.value[index],
                status: 'free'
              }
            }
            ElMessage.success(`房间 ${room.roomNumber} 退租成功`)
            roomDetailVisible.value = false
            loading.value = false
          }, 500)
        } catch (error) {
          console.error('退租失败:', error)
          ElMessage.error('退租失败，请稍后重试')
          loading.value = false
        }
      })
      .catch(() => {
        // 用户取消操作
      })
  }

  // 初始化数据
  const initData = async () => {
    loading.value = true
    try {
      console.log('开始获取房间数据...')
      
      // 使用try-catch包装API调用，获取更详细的错误信息
      try {
        // 添加showErrorMessage为false，避免默认的错误提示
        const roomData = await request.get<any>({ 
          url: '/room/status',
          showErrorMessage: false
        })
        
        console.log('API返回原始数据类型:', typeof roomData)
        console.log('API返回原始数据:', roomData)
        
        // 确保roomList.value是数组格式
        if (Array.isArray(roomData)) {
          roomList.value = roomData
        } else if (roomData && typeof roomData === 'object') {
          // 兼容多种可能的数据格式
          roomList.value = (roomData as any)?.records || (roomData as any)?.data || []
        } else {
          roomList.value = []
        }
      } catch (apiError) {
        console.error('API调用错误详情:', apiError)
         throw apiError
      }
      
      // 为所有房间数据补全必要的属性
      roomList.value = roomList.value.map((room: any) => ({
        ...room,
        isCardInserted: room.isCardInserted || false,
        lockStatus: room.lockStatus || 'normal',
        gatewayStatus: room.gatewayStatus || 'online',
        lightStatus: room.lightStatus || 'off',
        acStatus: room.acStatus || 'off',
        doorAbnormal: room.doorAbnormal || false,
        deviceFault: room.deviceFault || false,
        alerts: room.alerts || []
      }))
      
      console.log('处理后房间数据数量:', roomList.value.length)
      console.log('最终房间数据示例:', roomList.value.slice(0, 2))
      
      // 显示成功消息
      ElMessage.success(`成功加载 ${roomList.value.length} 个房间数据`)
      
    } catch (error) {
      console.error('获取房间数据整体异常:', error)
      ElMessage.error('获取房间数据失败，请稍后重试')
      roomList.value = []
    } finally {
      loading.value = false
    }
  }

  // 房间点击事件
  const handleRoomClick = (room: RoomDisplayInfo) => {
    selectedRoom.value = { ...room }
    // 初始化客人信息
    guestInfo.value = {
      guestName: room.guestName || '',
      gender: 'male',
      idCard: '',
      checkInTime: room.checkInTime ? new Date(room.checkInTime) : new Date(),
      expectedCheckOutTime: room.expectedCheckoutTime
        ? new Date(room.expectedCheckoutTime)
        : new Date(),
      stayDays: room.stayDays || 1,
      cardNumber: '',
      cardType: ''
    }
    alertTime.value = new Date().toLocaleString('zh-CN')
    roomDetailVisible.value = true
  }

  // 退房操作
  const handleCheckout = () => {
    if (!selectedRoom.value) return

    ElMessageBox.confirm('确定要为该房间办理退房吗？', '确认退房', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(async () => {
      try {
        loading.value = true
        // 在实际项目中，这里应该调用API办理退房
        // await RoomService.checkoutRoom(selectedRoom.value.id)

        // 模拟退房成功
        setTimeout(() => {
          // 更新房间状态
          const index = roomList.value.findIndex((r) => r.id === selectedRoom.value?.id)
          if (index !== -1) {
            roomList.value[index] = {
              ...roomList.value[index],
              status: 'free',
              checkInTime: undefined,
              guestName: undefined,
              stayDays: undefined,
              expectedCheckoutTime: undefined
            }
          }

          ElMessage.success(`房间 ${selectedRoom.value?.roomNumber} 退房成功`)
          roomDetailVisible.value = false
          loading.value = false
        }, 1000)
      } catch (error) {
        console.error('退房失败:', error)
        ElMessage.error('退房失败，请稍后重试')
        loading.value = false
      }
    })
  }

  // 当入住时间或入住天数改变时，自动计算预计退房时间
  watch(
    [() => guestInfo.value.checkInTime, () => guestInfo.value.stayDays],
    () => {
      if (guestInfo.value.checkInTime && guestInfo.value.stayDays > 0) {
        const checkOutDate = new Date(guestInfo.value.checkInTime)
        checkOutDate.setDate(checkOutDate.getDate() + guestInfo.value.stayDays)
        checkOutDate.setHours(12, 0, 0, 0)
        guestInfo.value.expectedCheckOutTime = checkOutDate
      }
    },
    { immediate: true }
  )

  // 处理入住操作
  const handleCheckin = () => {
    // 验证表单
    if (!guestInfo.value.guestName) {
      ElMessage.error('请输入客人姓名')
      return
    }
    if (!guestInfo.value.gender) {
      ElMessage.error('请选择性别')
      return
    }
    if (!guestInfo.value.idCard) {
      ElMessage.error('请输入身份证号')
      return
    }
    if (!guestInfo.value.checkInTime) {
      ElMessage.error('请选择入住时间')
      return
    }
    if (!guestInfo.value.expectedCheckOutTime) {
      ElMessage.error('请选择预计退房时间')
      return
    }

    ElMessageBox.confirm('确认要为该房间办理入住手续吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'success'
    })
      .then(() => {
        try {
          loading.value = true
          // 模拟入住操作
          setTimeout(() => {
            if (selectedRoom.value) {
              const index = roomList.value.findIndex((r) => r.id === selectedRoom.value?.id)
              if (index !== -1) {
                roomList.value[index] = {
                  ...roomList.value[index],
                  status: 'occupied',
                  guestName: guestInfo.value.guestName,
                  checkInTime: guestInfo.value.checkInTime
                    ?.toISOString()
                    .replace('T', ' ')
                    .split('.')[0],
                  expectedCheckoutTime: guestInfo.value.expectedCheckOutTime
                    ?.toISOString()
                    .replace('T', ' ')
                    .split('.')[0],
                  cardNumber: guestInfo.value.cardNumber,
                  cardType: guestInfo.value.cardType,
                  stayDays: guestInfo.value.stayDays
                }
              }
            }
            ElMessage.success('入住成功')
            roomDetailVisible.value = false
            loading.value = false
          }, 1000)
        } catch (error) {
          console.error('入住失败:', error)
          ElMessage.error('入住失败，请稍后重试')
          loading.value = false
        }
      })
      .catch(() => {
        // 用户取消操作
      })
  }

  // 处理发卡操作
  const handleIssueCard = () => {
    ElMessageBox.confirm('确认要为客人发卡吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'info'
    })
      .then(() => {
        // 模拟发卡操作
        ElMessage.success('发卡成功')
      })
      .catch(() => {
        // 用户取消操作
      })
  }

  // 处理取卡操作
  const handleReturnCard = () => {
    ElMessageBox.confirm('确认要为客人取卡吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
      .then(() => {
        // 模拟取卡操作
        ElMessage.success('取卡成功')
      })
      .catch(() => {
        // 用户取消操作
      })
  }
  // 组件挂载时初始化数据
  onMounted(() => {
    initData()
  })

  // 组件激活时重新初始化数据（解决页面切换显示空白问题）
  onActivated(() => {
    initData()
  })
</script>

<style scoped>
  /* 房间状态页面样式 */
  .room-status-container {
    /* 房间状态页面样式 */
    padding: 0; /* 页面内边距 */
  }

  .header-actions {
    /* 页面标题操作按钮样式 */
    display: flex; /* 标题操作按钮水平居中 */
    gap: 10px; /* 标题操作按钮间距 */
  }

  /* 总览卡片样式 */
  .dashboard-overview {
    display: flex;
    gap: 15px;
    margin-bottom: 0; /* 进一步减小统计区域与列表之间的间距 */
    overflow-x: auto;
  }

  .dashboard-overview::-webkit-scrollbar {
    height: 6px; /* 滚动条高度 */
  }

  .dashboard-overview::-webkit-scrollbar-track {
    background: #f1f1f1;
  }

  .dashboard-overview::-webkit-scrollbar-thumb {
    background: #888;
    border-radius: 3px;
  }

  .dashboard-overview::-webkit-scrollbar-thumb:hover {
    background: #555;
  }

  .overview-card {
    display: flex;
    flex-grow: 1; /* 允许卡片在空间充足时伸展 */
    flex-shrink: 1; /* 允许卡片在空间不足时缩小 */
    align-items: center;
    min-width: 30px; /* 设置较小的最小宽度，允许卡片更灵活地缩小 */
    max-width: 150px; /* 设置最大宽度，防止卡片过度伸展 */
    padding: 10px 8px; /* 减小内边距以适应更小的宽度 */
    background-color: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgb(0 0 0 / 10%);
  }

  .overview-icon {
    /* 总览卡片图标样式 */
    display: flex; /* 总览卡片图标使用flex布局 */
    align-items: center; /* 总览卡片图标垂直居中 */
    justify-content: center; /* 总览卡片图标水平居中 */
    width: 35px; /* 总览卡片图标宽度 */
    height: 35px; /* 总览卡片图标高度 */
    margin-right: 12px; /* 总览卡片图标与文本间距 */
    background-color: #f0f9ff; /* 总览卡片图标背景颜色 */
    border-radius: 50%; /* 总览卡片图标圆角 */
  }

  .overview-icon i,               /* 总览卡片图标样式 */
  .overview-icon .el-icon {
    /* 总览卡片图标样式 */
    font-size: 18px; /* 限制图标大小 */
  }

  .overview-icon i {
    /* 总览卡片图标样式 */
    font-size: 20px;
    color: #1890ff;
  }

  .overview-content {
    display: flex;
    flex: 1;
    flex-direction: column;
    align-items: center;
  }

  .overview-title {
    margin-bottom: 2px;
    font-size: 12px; /* 减小字体大小以适应更小的卡片 */
    color: #606266;
    text-align: center;
  }

  .overview-value {
    font-size: 18px; /* 减小字体大小以适应更小的卡片 */
    font-weight: 600;
    color: #303133;
    text-align: center;
  }

  /* 房间状态标签页样式 */
  .room-status-tabs {
    position: relative;
    margin-top: -20px; /* 使用更大的负边距进一步减小与统计区域的间距 */
    margin-bottom: 0; /* 移除标签页底部边距 */
  }

  /* 针对Element UI的tabs组件样式覆盖 */
  .room-status-tabs .el-tabs__header {
    height: 0; /* 隐藏tabs头部 */
    margin: 0 !important; /* 移除tabs头部的默认边距 */
    overflow: hidden;
  }

  .room-status-tabs .el-tabs__content {
    padding-top: 0 !important; /* 移除tabs内容区域的顶部内边距 */
  }

  /* 确保没有其他边距或内边距影响 */
  .room-status-tabs > * {
    padding: 0 !important;
    margin: 0 !important;
  }

  /* 房间列表样式 */
  .room-list {
    /* 房间列表样式 */
    display: grid; /* 房间列表使用网格布局 */
    grid-template-columns: repeat(
      auto-fill,
      minmax(150px, 1fr)
    ); /* 房间列表每个网格项最小宽度为150px，最大宽度为1fr */

    gap: 15px; /* 房间列表网格项间距 */
  }

  /* 房间卡片样式 */
  .room-card {
    /* 房间卡片样式 */
    display: flex; /* 房间卡片使用flex布局 */
    flex-direction: column; /* 房间卡片内容垂直排列 */
    padding: 15px; /* 房间卡片内边距 */
    cursor: pointer; /* 房间卡片鼠标悬停样式 */
    background-color: #fff; /* 房间卡片背景颜色 */
    border-radius: 8px; /* 房间卡片圆角 */
    box-shadow: 0 2px 8px rgb(0 0 0 / 10%); /* 房间卡片阴影 */
    transition: all 0.3s; /* 房间卡片鼠标悬停过渡效果 */
  }

  /* 房间头部信息样式 */
  .room-header {
    display: flex; /* 房间头部信息使用flex布局 */
    align-items: center; /* 房间头部信息垂直居中 */
    justify-content: center; /* 房间头部信息居中对齐 */
    margin-bottom: 10px; /* 房间头部信息与下方内容间距 */
  }

  .room-number {
    /* 房间号样式 */
    flex: 1; /* 房间号占用剩余空间 */
    font-size: 18px; /* 房间号字体大小 */
    font-weight: 600; /* 房间号字体粗细 */
    color: #303133; /* 房间号字体颜色 */
    text-align: center; /* 房间号居中对齐 */
  }

  .room-type {
    /* 房间类型样式 */
    flex: 1; /* 房间类型占用剩余空间 */
    font-size: 14px; /* 房间类型字体大小 */
    color: #606266; /* 房间类型字体颜色 */
    text-align: center; /* 房间类型居中对齐 */
  }

  .room-card:hover {
    /* 房间卡片鼠标悬停样式 */
    box-shadow: 0 4px 12px rgb(0 0 0 / 15%); /* 房间卡片鼠标悬停阴影 */
  }

  .room-occupied {
    /* 房间占用样式 */
    border-left: 4px solid #67c23a; /* 房间占用边框颜色 */
  }

  .room-empty {
    /* 房间空样式 */
    border-left: 4px solid #909399; /* 房间空边框颜色 */
  }

  .room-maintenance {
    /* 房间维修样式 */
    border-left: 4px solid #f56c6c; /* 房间维修边框颜色 */
  }

  /* 房间信息样式 */
  .room-info {
    /* 房间信息样式 */
    flex: 1; /* 房间信息占用剩余空间 */
    margin: 5px 0; /* 房间信息与下方内容间距 */
    text-align: center; /* 房间信息居中对齐 */
  }

  .room-status {
    /* 房间状态样式 */
    display: flex; /* 房间状态使用flex布局 */
    gap: 1px; /* 房间状态与下方内容间距 */
    align-items: center; /* 房间状态垂直居中 */
    justify-content: center; /* 房间状态居中对齐 */
    margin-bottom: 1px; /* 房间状态与下方内容间距 */
  }

  .checkin-time {
    /* 入住时间样式 */
    font-size: 12px; /* 入住时间字体大小 */
    color: #909399; /* 入住时间字体颜色 */
  }

  .room-alarms {
    /* 房间报警样式 */
    display: flex; /* 房间报警使用flex布局 */
    gap: 3px; /* 减小间距以适应卡片 */
  }

  .room-alarm-door {
    /* 房间报警门样式 */
    font-size: 14px; /* 减小图标大小以适应卡片 */
    color: #e6a23c; /* 房间报警门字体颜色 */
  }

  .room-alarm-device {
    /* 房间报警设备样式 */
    font-size: 14px; /* 减小图标大小以适应卡片 */
    color: #f56c6c; /* 房间报警设备字体颜色 */
  }

  /* 服务图标区域样式 - 确保图标在一排显示并平分居中 */
  .service-icons {
    /* 服务图标区域样式 */
    display: flex; /* 服务图标区域使用flex布局 */
    flex-wrap: nowrap; /* 禁止换行 */
    gap: 5px; /* 进一步减小间距，使图标能在一排显示 */
    justify-content: center; /* 服务图标区域居中对齐 */
    padding-top: 2px; /* 减小内边距 */
    margin-top: 3px; /* 减小与上方内容的间距 */
  }

  /* 服务图标基础样式 - 图标灰色改为透明50% */
  .service-icon {
    display: flex !important; /* 确保flex布局 */
    align-items: center; /* 垂直居中 */
    justify-content: center; /* 水平居中 */
    width: 28px; /* 略微减小宽度以适应卡片 */
    height: 28px; /* 略微减小高度以适应卡片 */
    font-size: 13px; /* 略微减小图标大小以适应卡片 */
    color: #606266;
    background-color: #fff; /* 添加背景色确保图标元素可见 */
    border-radius: 4px;
    opacity: 0.1; /* 改为透明10% */
    transition: all 0.3s;
  }

  /* 为了测试，暂时移除未激活状态的灰色样式 */

  /* 激活状态公共样式 */
  .service-icon.active {
    opacity: 1;
  }

  /* 清理服务激活状态（绿色） */
  .service-clean.active {
    color: #67c23a;
  }

  /* 勿扰服务激活状态（红色） */
  .service-dnd.active {
    color: #f56c6c;
  }

  /* 退房服务激活状态（橙色） */
  .service-checkout.active {
    color: #e6a23c;
  }

  /* SOS服务激活状态（红色） */
  .service-sos.active {
    color: #f56c6c;
    animation: pulse 1.5s infinite;
  }

  /* 开门服务激活状态（橙色） */
  .service-open-door.active {
    color: #e6a23c;
  }

  /* 维修服务激活状态（红色） */
  .service-repair.active {
    color: #f56c6c;
  }

  /* SOS脉冲动画 */
  @keyframes pulse {
    0% {
      transform: scale(1);
    }

    50% {
      transform: scale(1.2);
    }

    100% {
      transform: scale(1);
    }
  }

  /* 房间详情对话框样式 */
  .custom-dialog {
    display: flex;
    flex-direction: column;
  }

  .custom-dialog .el-dialog__body {
    flex: 1;
    padding: 20px;
    overflow-y: auto;
  }

  .room-detail {
    padding: 10px 0;
  }

  .detail-section {
    margin-bottom: 20px;
  }

  .detail-section h3 {
    padding-bottom: 10px;
    margin: 0 0 15px;
    font-size: 16px;
    font-weight: 600;
    color: #303133;
    border-bottom: 1px solid #ebeef5;
  }

  .detail-row {
    display: flex;
    flex-wrap: wrap;
    margin-bottom: 10px;
  }

  .detail-item {
    flex: 1;
    min-width: 200px;
    margin-bottom: 10px;
  }

  .detail-label {
    display: inline-block;
    width: 100px;
    font-size: 14px;
    color: #606266;
  }

  .detail-value {
    font-size: 14px;
    color: #303133;
  }

  /* 设备状态列表样式 */
  .device-status-list {
    display: flex;
    flex-wrap: wrap;
    gap: 15px;
  }

  .device-item {
    display: flex;
    align-items: center;
    margin-bottom: 10px;
  }

  .device-name {
    width: 80px;
    font-size: 14px;
    color: #606266;
  }

  .device-detail {
    margin-left: 10px;
    font-size: 14px;
    color: #303133;
  }

  /* 异常提醒列表样式 */
  .alert-list {
    padding: 15px;
    background-color: #fef0f0;
    border: 1px solid #fbc4c4;
    border-radius: 4px;
  }

  .alert-item {
    display: flex;
    align-items: center;
    margin-bottom: 10px;
  }

  .alert-item:last-child {
    margin-bottom: 0;
  }

  .alert-icon {
    margin-right: 10px;
    font-size: 16px;
    color: #f56c6c;
  }

  .alert-content {
    flex: 1; /* 异常提醒内容占用剩余空间 */
    font-size: 14px; /* 异常提醒内容字体大小 */
    color: #f56c6c; /* 异常提醒内容字体颜色 */
  }

  .alert-time {
    /* 异常提醒时间样式 */
    font-size: 12px; /* 异常提醒时间字体大小 */
    color: #909399; /* 异常提醒时间字体颜色 */
  }
</style>
