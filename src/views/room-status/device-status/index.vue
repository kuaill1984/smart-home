<template>
  <div class="device-status-container">
    <div class="page-header">
      <h2>设备状态</h2>
      <div class="header-actions">
        <el-button type="primary" @click="refreshStatus">刷新</el-button>
        <el-button @click="batchControl">批量控制</el-button>
      </div>
    </div>

    <div class="search-filter">
      <el-input
        v-model="searchKeyword"
        placeholder="搜索设备名称/设备ID/房间号"
        prefix-icon="el-icon-search"
        class="search-input"
      />
      <el-select v-model="statusFilter" placeholder="设备状态" class="filter-select">
        <el-option label="全部" value="" />
        <el-option label="在线" value="online" />
        <el-option label="离线" value="offline" />
        <el-option label="故障" value="fault" />
      </el-select>
      <el-select v-model="deviceTypeFilter" placeholder="设备类型" class="filter-select">
        <el-option label="全部" value="" />
        <el-option label="灯光" value="light" />
        <el-option label="空调" value="airConditioner" />
        <el-option label="电视" value="tv" />
        <el-option label="窗帘" value="curtain" />
      </el-select>
      <el-select v-model="floorFilter" placeholder="楼层" class="filter-select">
        <el-option label="全部" value="" />
        <el-option v-for="floor in floors" :key="floor" :label="`${floor}楼`" :value="floor" />
      </el-select>
      <el-button type="primary" @click="handleSearch" icon="el-icon-search">搜索</el-button>
      <el-button @click="handleReset">重置</el-button>
    </div>

    <div class="status-summary">
      <div class="summary-card summary-card-online">
        <div class="summary-title">在线</div>
        <div class="summary-value">{{ onlineDevices }}</div>
      </div>
      <div class="summary-card summary-card-offline">
        <div class="summary-title">离线</div>
        <div class="summary-value">{{ offlineDevices }}</div>
      </div>
      <div class="summary-card summary-card-fault">
        <div class="summary-title">故障</div>
        <div class="summary-value">{{ faultDevices }}</div>
      </div>
      <div class="summary-card summary-card-total">
        <div class="summary-title">总计</div>
        <div class="summary-value">{{ totalDevices }}</div>
      </div>
    </div>

    <div class="device-list">
      <el-table v-loading="loading" :data="filteredDevices" border style="width: 100%">
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="deviceName" label="设备名称" />
        <el-table-column prop="deviceId" label="设备ID" />
        <el-table-column prop="deviceType" label="设备类型" width="100">
          <template #default="scope">
            {{ getDeviceTypeText(scope.row?.deviceType || '') }}
          </template>
        </el-table-column>
        <el-table-column prop="roomNumber" label="房间号" width="100" />
        <el-table-column prop="floor" label="楼层" width="80">
          <template #default="scope"> {{ scope.row?.floor }}楼 </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row?.status || '')">
              {{ getStatusText(scope.row?.status || '') }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="powerState" label="电源状态" width="100">
          <template #default="scope">
            <el-switch
              v-model="scope.row.powerState"
              active-color="#67c23a"
              inactive-color="#909399"
              @change="handlePowerChange(scope.row)"
              :disabled="scope.row.status !== 'online'"
              v-if="scope.row"
            />
          </template>
        </el-table-column>
        <el-table-column prop="updateTime" label="更新时间" width="180" />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="scope">
            <el-button
              @click="handleViewDetail(scope.row)"
              type="text"
              size="small"
              v-if="scope.row"
              >详情</el-button
            >
            <el-button
              @click="handleControl(scope.row)"
              type="text"
              size="small"
              :disabled="scope.row?.status !== 'online'"
              v-if="scope.row"
              >控制</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 分页 -->
    <div class="pagination-container">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="filteredDevices.length"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <!-- 设备详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      :title="`设备 ${selectedDevice?.deviceName} 详情`"
      width="600px"
    >
      <div class="device-detail" v-if="selectedDevice">
        <div class="detail-row">
          <div class="detail-item">
            <span class="detail-label">设备名称:</span>
            <span class="detail-value">{{ selectedDevice.deviceName }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">设备ID:</span>
            <span class="detail-value">{{ selectedDevice.deviceId }}</span>
          </div>
        </div>
        <div class="detail-row">
          <div class="detail-item">
            <span class="detail-label">设备类型:</span>
            <span class="detail-value">{{ getDeviceTypeText(selectedDevice.deviceType) }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">房间号:</span>
            <span class="detail-value">{{ selectedDevice.roomNumber }}</span>
          </div>
        </div>
        <div class="detail-row">
          <div class="detail-item">
            <span class="detail-label">楼层:</span>
            <span class="detail-value">{{ selectedDevice.floor }}楼</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">状态:</span>
            <el-tag :type="getStatusType(selectedDevice.status)">
              {{ getStatusText(selectedDevice.status) }}
            </el-tag>
          </div>
        </div>
        <div class="detail-row">
          <div class="detail-item">
            <span class="detail-label">电源状态:</span>
            <span class="detail-value">{{ selectedDevice.powerState ? '开启' : '关闭' }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">固件版本:</span>
            <span class="detail-value">{{ selectedDevice.firmwareVersion }}</span>
          </div>
        </div>
        <div class="detail-row">
          <div class="detail-item">
            <span class="detail-label">创建时间:</span>
            <span class="detail-value">{{ selectedDevice.createTime }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">更新时间:</span>
            <span class="detail-value">{{ selectedDevice.updateTime }}</span>
          </div>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 设备控制对话框 -->
    <el-dialog
      v-model="controlDialogVisible"
      :title="`控制 ${controlDevice?.deviceName}`"
      width="400px"
    >
      <div class="device-control" v-if="controlDevice">
        <div class="control-item">
          <span class="control-label">电源状态:</span>
          <el-switch
            v-model="controlForm.powerState"
            active-color="#67c23a"
            inactive-color="#909399"
          />
        </div>

        <!-- 根据设备类型显示不同的控制选项 -->
        <div v-if="controlDevice.deviceType === 'light'">
          <div class="control-item">
            <span class="control-label">亮度:</span>
            <el-slider v-model="controlForm.brightness" :min="0" :max="100" />
          </div>
        </div>

        <div v-if="controlDevice.deviceType === 'airConditioner'">
          <div class="control-item">
            <span class="control-label">温度:</span>
            <el-input-number v-model="controlForm.temperature" :min="16" :max="30" />
          </div>
          <div class="control-item">
            <span class="control-label">模式:</span>
            <el-select v-model="controlForm.mode">
              <el-option label="制冷" value="cool" />
              <el-option label="制热" value="heat" />
              <el-option label="送风" value="fan" />
              <el-option label="自动" value="auto" />
            </el-select>
          </div>
          <div class="control-item">
            <span class="control-label">风速:</span>
            <el-select v-model="controlForm.fanSpeed">
              <el-option label="低" value="low" />
              <el-option label="中" value="medium" />
              <el-option label="高" value="high" />
              <el-option label="自动" value="auto" />
            </el-select>
          </div>
        </div>

        <div v-if="controlDevice.deviceType === 'curtain'">
          <div class="control-item">
            <span class="control-label">开合度:</span>
            <el-slider v-model="controlForm.openness" :min="0" :max="100" />
          </div>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="controlDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmControl">确认</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 批量控制对话框 -->
    <el-dialog v-model="batchControlDialogVisible" title="批量控制设备" width="400px">
      <div class="batch-control">
        <div class="control-item">
          <span class="control-label">操作类型:</span>
          <el-select v-model="batchControlForm.action">
            <el-option label="全部开启" value="turnOn" />
            <el-option label="全部关闭" value="turnOff" />
          </el-select>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="batchControlDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmBatchControl">确认</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed, onMounted, onActivated } from 'vue'
  import { ElMessage, ElTag } from 'element-plus'

  // 设备信息类型定义
  interface DeviceInfo {
    id: number
    deviceName: string
    deviceId: string
    deviceType: string
    roomNumber: string
    floor: number
    status: string
    powerState: boolean
    firmwareVersion: string
    createTime: string
    updateTime: string
  }

  // 设备列表数据
  const deviceList = ref<DeviceInfo[]>([])
  const loading = ref(false)
  const currentPage = ref(1)
  const pageSize = ref(10)
  const searchKeyword = ref('')
  const statusFilter = ref('')
  const deviceTypeFilter = ref('')
  const floorFilter = ref('')
  const detailDialogVisible = ref(false)
  const controlDialogVisible = ref(false)
  const batchControlDialogVisible = ref(false)
  const selectedDevice = ref<DeviceInfo | null>(null)
  const controlDevice = ref<DeviceInfo | null>(null)

  // 控制表单数据
  const controlForm = ref({
    powerState: false,
    brightness: 100,
    temperature: 25,
    mode: 'auto',
    fanSpeed: 'auto',
    openness: 100
  })

  // 批量控制表单数据
  const batchControlForm = ref({
    action: 'turnOn'
  })

  // 模拟数据 - 在实际环境中应从API获取
  const mockDeviceData: DeviceInfo[] = [
    {
      id: 1,
      deviceName: '8101房间主灯',
      deviceId: 'DEV20240001',
      deviceType: 'light',
      roomNumber: '8101',
      floor: 1,
      status: 'online',
      powerState: true,
      firmwareVersion: 'v1.2.0',
      createTime: '2024-01-01 10:00:00',
      updateTime: '2024-01-20 15:30:00'
    },
    {
      id: 2,
      deviceName: '8101房间空调',
      deviceId: 'DEV20240002',
      deviceType: 'airConditioner',
      roomNumber: '8101',
      floor: 1,
      status: 'online',
      powerState: false,
      firmwareVersion: 'v2.1.0',
      createTime: '2024-01-01 10:00:00',
      updateTime: '2024-01-20 15:30:00'
    },
    {
      id: 3,
      deviceName: '8101房间电视',
      deviceId: 'DEV20240003',
      deviceType: 'tv',
      roomNumber: '8101',
      floor: 1,
      status: 'online',
      powerState: false,
      firmwareVersion: 'v3.0.0',
      createTime: '2024-01-01 10:00:00',
      updateTime: '2024-01-20 15:30:00'
    },
    {
      id: 4,
      deviceName: '8101房间窗帘',
      deviceId: 'DEV20240004',
      deviceType: 'curtain',
      roomNumber: '8101',
      floor: 1,
      status: 'online',
      powerState: false,
      firmwareVersion: 'v1.1.0',
      createTime: '2024-01-01 10:00:00',
      updateTime: '2024-01-20 15:30:00'
    },
    {
      id: 5,
      deviceName: '8102房间主灯',
      deviceId: 'DEV20240005',
      deviceType: 'light',
      roomNumber: '8102',
      floor: 1,
      status: 'online',
      powerState: false,
      firmwareVersion: 'v1.2.0',
      createTime: '2024-01-01 10:00:00',
      updateTime: '2024-01-20 15:30:00'
    },
    {
      id: 6,
      deviceName: '8102房间空调',
      deviceId: 'DEV20240006',
      deviceType: 'airConditioner',
      roomNumber: '8102',
      floor: 1,
      status: 'offline',
      powerState: false,
      firmwareVersion: 'v2.1.0',
      createTime: '2024-01-01 10:00:00',
      updateTime: '2024-01-18 10:45:00'
    },
    {
      id: 7,
      deviceName: '201房间主灯',
      deviceId: 'DEV20240007',
      deviceType: 'light',
      roomNumber: '201',
      floor: 2,
      status: 'online',
      powerState: true,
      firmwareVersion: 'v1.2.0',
      createTime: '2024-01-01 10:00:00',
      updateTime: '2024-01-20 15:30:00'
    },
    {
      id: 8,
      deviceName: '201房间空调',
      deviceId: 'DEV20240008',
      deviceType: 'airConditioner',
      roomNumber: '201',
      floor: 2,
      status: 'fault',
      powerState: false,
      firmwareVersion: 'v2.1.0',
      createTime: '2024-01-01 10:00:00',
      updateTime: '2024-01-19 16:30:00'
    }
  ]

  // 获取楼层列表
  const floors = computed(() => {
    const floorSet = new Set<number>()
    deviceList.value.forEach((device) => floorSet.add(device.floor))
    return Array.from(floorSet).sort()
  })

  // 过滤后的设备列表
  const filteredDevices = computed(() => {
    let result = [...deviceList.value]

    // 关键词搜索
    if (searchKeyword.value) {
      const keyword = searchKeyword.value.toLowerCase()
      result = result.filter(
        (device) =>
          device.deviceName.toLowerCase().includes(keyword) ||
          device.deviceId.toLowerCase().includes(keyword) ||
          device.roomNumber.toLowerCase().includes(keyword)
      )
    }

    // 状态筛选
    if (statusFilter.value) {
      result = result.filter((device) => device.status === statusFilter.value)
    }

    // 设备类型筛选
    if (deviceTypeFilter.value) {
      result = result.filter((device) => device.deviceType === deviceTypeFilter.value)
    }

    // 楼层筛选
    if (floorFilter.value) {
      result = result.filter((device) => device.floor === parseInt(floorFilter.value))
    }

    // 分页处理
    const start = (currentPage.value - 1) * pageSize.value
    const end = start + pageSize.value
    return result.slice(start, end)
  })

  // 统计数据
  const onlineDevices = computed(() => deviceList.value.filter((d) => d.status === 'online').length)
  const offlineDevices = computed(
    () => deviceList.value.filter((d) => d.status === 'offline').length
  )
  const faultDevices = computed(() => deviceList.value.filter((d) => d.status === 'fault').length)
  const totalDevices = computed(() => deviceList.value.length)

  // 获取状态文本
  const getStatusText = (status: string) => {
    const statusMap: Record<string, string> = {
      online: '在线',
      offline: '离线',
      fault: '故障'
    }
    return statusMap[status] || status
  }

  // 获取状态标签类型
  const getStatusType = (status: string) => {
    const typeMap: Record<string, 'success' | 'warning' | 'danger' | 'info'> = {
      online: 'success',
      offline: 'warning',
      fault: 'danger'
    }
    return typeMap[status] || 'info'
  }

  // 获取设备类型文本
  const getDeviceTypeText = (deviceType: string) => {
    const typeMap: Record<string, string> = {
      light: '灯光',
      airConditioner: '空调',
      tv: '电视',
      curtain: '窗帘'
    }
    return typeMap[deviceType] || deviceType
  }

  // 初始化数据
  const initData = async () => {
    loading.value = true
    try {
      // 在实际项目中，这里应该调用API获取数据
      // const response = await DeviceService.getDeviceList({ page: currentPage.value, size: pageSize.value })
      // deviceList.value = response.records || []

      // 使用模拟数据
      deviceList.value = mockDeviceData
    } catch (error) {
      console.error('获取设备列表失败:', error)
      ElMessage.error('获取设备列表失败，请稍后重试')
    } finally {
      loading.value = false
    }
  }

  // 刷新状态
  const refreshStatus = async () => {
    await initData()
    ElMessage.success('设备状态已刷新')
  }

  // 搜索
  const handleSearch = () => {
    currentPage.value = 1
  }

  // 重置
  const handleReset = () => {
    searchKeyword.value = ''
    statusFilter.value = ''
    deviceTypeFilter.value = ''
    floorFilter.value = ''
    currentPage.value = 1
  }

  // 分页处理
  const handleSizeChange = (size: number) => {
    pageSize.value = size
    currentPage.value = 1
  }

  const handleCurrentChange = (current: number) => {
    currentPage.value = current
  }

  // 查看详情
  const handleViewDetail = (device: DeviceInfo) => {
    selectedDevice.value = { ...device }
    detailDialogVisible.value = true
  }

  // 电源状态切换
  const handlePowerChange = async (device: DeviceInfo) => {
    try {
      loading.value = true
      // 在实际项目中，这里应该调用API控制设备电源
      // await DeviceService.controlDevice(device.id, { powerState: device.powerState })

      // 模拟控制成功
      setTimeout(() => {
        ElMessage.success(`${device.deviceName} ${device.powerState ? '开启' : '关闭'}成功`)
        loading.value = false
      }, 500)
    } catch (error) {
      console.error('控制设备失败:', error)
      // 控制失败时回滚状态
      device.powerState = !device.powerState
      ElMessage.error('控制设备失败，请稍后重试')
      loading.value = false
    }
  }

  // 打开设备控制对话框
  const handleControl = (device: DeviceInfo) => {
    controlDevice.value = { ...device }
    controlForm.value = {
      powerState: device.powerState,
      brightness: 100,
      temperature: 25,
      mode: 'auto',
      fanSpeed: 'auto',
      openness: 100
    }
    controlDialogVisible.value = true
  }

  // 确认设备控制
  const confirmControl = async () => {
    if (!controlDevice.value) return

    try {
      loading.value = true
      // 在实际项目中，这里应该调用API控制设备
      // await DeviceService.controlDevice(controlDevice.value.id, controlForm.value)

      // 保存当前的控制设备引用，以防在setTimeout期间变为null
      const currentControlDevice = controlDevice.value

      // 模拟控制成功
      setTimeout(() => {
        // 检查保存的引用是否仍然有效
        if (!currentControlDevice) {
          loading.value = false
          return
        }

        // 更新设备列表中的数据
        const index = deviceList.value.findIndex((d) => d.id === currentControlDevice.id)
        if (index !== -1) {
          deviceList.value[index] = { ...deviceList.value[index], ...controlForm.value }
        }

        ElMessage.success(`${currentControlDevice.deviceName} 控制成功`)
        controlDialogVisible.value = false
        loading.value = false
      }, 800)
    } catch (error) {
      console.error('控制设备失败:', error)
      ElMessage.error('控制设备失败，请稍后重试')
      loading.value = false
    }
  }

  // 打开批量控制对话框
  const batchControl = () => {
    batchControlDialogVisible.value = true
  }

  // 确认批量控制
  const confirmBatchControl = async () => {
    try {
      loading.value = true
      // 在实际项目中，这里应该调用API批量控制设备
      // await DeviceService.batchControlDevices({ action: batchControlForm.value.action })

      // 模拟批量控制成功
      setTimeout(() => {
        ElMessage.success('批量控制操作已发起，请等待执行完成')
        batchControlDialogVisible.value = false
        loading.value = false
      }, 1000)
    } catch (error) {
      console.error('批量控制设备失败:', error)
      ElMessage.error('批量控制设备失败，请稍后重试')
      loading.value = false
    }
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
  .device-status-container {
    padding: 20px;
  }

  .page-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20px;
  }

  .page-header h2 {
    margin: 0;
    font-size: 20px;
    font-weight: 600;
  }

  .header-actions {
    display: flex;
    gap: 10px;
  }

  .search-filter {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-bottom: 20px;
  }

  .search-input {
    width: 300px;
  }

  .filter-select {
    width: 150px;
  }

  .status-summary {
    display: flex;
    flex-wrap: wrap;
    gap: 15px;
    margin-bottom: 20px;
  }

  .summary-card {
    flex: 1;
    min-width: 180px;
    padding: 15px;
    background-color: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgb(0 0 0 / 10%);
  }

  .summary-card-online {
    border-left: 4px solid #67c23a;
  }

  .summary-card-offline {
    border-left: 4px solid #e6a23c;
  }

  .summary-card-fault {
    border-left: 4px solid #f56c6c;
  }

  .summary-card-total {
    border-left: 4px solid #909399;
  }

  .summary-title {
    margin-bottom: 8px;
    font-size: 14px;
    color: #606266;
  }

  .summary-value {
    font-size: 24px;
    font-weight: 600;
    color: #303133;
  }

  .device-list {
    margin-bottom: 20px;
  }

  .pagination-container {
    display: flex;
    justify-content: flex-end;
    padding-top: 10px;
  }

  /* 详情对话框样式 */
  .device-detail {
    padding: 10px 0;
  }

  .detail-row {
    display: flex;
    margin-bottom: 15px;
  }

  .detail-item {
    flex: 1;
    margin-right: 20px;
  }

  .detail-item:last-child {
    margin-right: 0;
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

  /* 控制对话框样式 */
  .device-control,
  .batch-control {
    padding: 10px 0;
  }

  .control-item {
    display: flex;
    align-items: center;
    margin-bottom: 15px;
  }

  .control-item:last-child {
    margin-bottom: 0;
  }

  .control-label {
    display: inline-block;
    width: 80px;
    font-size: 14px;
    color: #606266;
  }
</style>
