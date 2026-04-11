<template>
  <div class="gateway-status-container">
    <div class="page-header">
      <h2>网关状态</h2>
      <div class="header-actions">
        <el-button type="primary" @click="refreshStatus">刷新</el-button>
        <el-button @click="handleRestartAll">批量重启</el-button>
      </div>
    </div>

    <div class="search-filter">
      <el-input
        v-model="searchKeyword"
        placeholder="搜索网关名称/设备ID/IP地址"
        prefix-icon="el-icon-search"
        class="search-input"
      />
      <el-select v-model="statusFilter" placeholder="网关状态" class="filter-select">
        <el-option label="全部" value="" />
        <el-option label="在线" value="online" />
        <el-option label="离线" value="offline" />
        <el-option label="故障" value="fault" />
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
        <div class="summary-value">{{ onlineGateways }}</div>
      </div>
      <div class="summary-card summary-card-offline">
        <div class="summary-title">离线</div>
        <div class="summary-value">{{ offlineGateways }}</div>
      </div>
      <div class="summary-card summary-card-fault">
        <div class="summary-title">故障</div>
        <div class="summary-value">{{ faultGateways }}</div>
      </div>
      <div class="summary-card summary-card-total">
        <div class="summary-title">总计</div>
        <div class="summary-value">{{ totalGateways }}</div>
      </div>
    </div>

    <div class="gateway-list">
      <el-table v-loading="loading" :data="filteredGateways" border style="width: 100%">
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="gatewayName" label="网关名称" />
        <el-table-column prop="deviceId" label="设备ID" />
        <el-table-column prop="ip" label="IP地址" />
        <el-table-column prop="port" label="端口" width="80" />
        <el-table-column prop="floor" label="楼层" width="80">
          <template #default="scope">
            <span v-if="scope.row">{{ scope.row?.floor }}楼</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag v-if="scope.row" :type="getStatusType(scope.row?.status || '')">
              {{ getStatusText(scope.row?.status || '') }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="firmwareVersion" label="固件版本" width="120" />
        <el-table-column prop="roomNumber" label="关联房间" />
        <el-table-column prop="updateTime" label="更新时间" width="180" />
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="scope">
            <el-button
              @click="handleViewDetail(scope.row)"
              type="text"
              size="small"
              v-if="scope.row"
              >详情</el-button
            >
            <el-button
              @click="handleRestart(scope.row?.id || 0)"
              type="text"
              size="small"
              :disabled="scope.row?.status === 'offline'"
              v-if="scope.row"
              >重启</el-button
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
        :total="filteredGateways.length"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <!-- 网关详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      :title="`网关 ${selectedGateway?.gatewayName} 详情`"
      width="600px"
    >
      <div class="gateway-detail" v-if="selectedGateway">
        <div class="detail-row">
          <div class="detail-item">
            <span class="detail-label">网关名称:</span>
            <span class="detail-value">{{ selectedGateway.gatewayName }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">设备ID:</span>
            <span class="detail-value">{{ selectedGateway.deviceId }}</span>
          </div>
        </div>
        <div class="detail-row">
          <div class="detail-item">
            <span class="detail-label">IP地址:</span>
            <span class="detail-value">{{ selectedGateway.ip }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">端口:</span>
            <span class="detail-value">{{ selectedGateway.port }}</span>
          </div>
        </div>
        <div class="detail-row">
          <div class="detail-item">
            <span class="detail-label">楼层:</span>
            <span class="detail-value">{{ selectedGateway.floor }}楼</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">状态:</span>
            <el-tag :type="getStatusType(selectedGateway.status)">
              {{ getStatusText(selectedGateway.status) }}
            </el-tag>
          </div>
        </div>
        <div class="detail-row">
          <div class="detail-item">
            <span class="detail-label">固件版本:</span>
            <span class="detail-value">{{ selectedGateway.firmwareVersion }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">关联房间:</span>
            <span class="detail-value">{{ selectedGateway.roomNumber || '无' }}</span>
          </div>
        </div>
        <div class="detail-row">
          <div class="detail-item">
            <span class="detail-label">创建时间:</span>
            <span class="detail-value">{{ selectedGateway.createTime }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">更新时间:</span>
            <span class="detail-value">{{ selectedGateway.updateTime }}</span>
          </div>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed, onMounted, onActivated } from 'vue'
  import { ElMessage, ElTag, ElMessageBox } from 'element-plus'
  import type { GatewayInfo } from '../../../types/room'

  // 网关列表数据
  const gatewayList = ref<GatewayInfo[]>([])
  const loading = ref(false)
  const currentPage = ref(1)
  const pageSize = ref(10)
  const searchKeyword = ref('')
  const statusFilter = ref('')
  const floorFilter = ref('')
  const detailDialogVisible = ref(false)
  const selectedGateway = ref<GatewayInfo | null>(null)

  // 模拟数据 - 在实际环境中应从API获取
  const mockGatewayData: GatewayInfo[] = [
    {
      id: 1,
      gatewayName: '一楼网关A',
      deviceId: 'GW20240001',
      ip: '192.168.1.101',
      port: 8080,
      floor: 1,
      status: 'online',
      firmwareVersion: 'v2.3.0',
      createTime: '2024-01-01 10:00:00',
      updateTime: '2024-01-20 15:30:00',
      roomNumber: '8101'
    },
    {
      id: 2,
      gatewayName: '一楼网关B',
      deviceId: 'GW20240002',
      ip: '192.168.1.102',
      port: 8080,
      floor: 1,
      status: 'online',
      firmwareVersion: 'v2.3.0',
      createTime: '2024-01-01 10:00:00',
      updateTime: '2024-01-20 15:30:00',
      roomNumber: '8102'
    },
    {
      id: 3,
      gatewayName: '二楼网关A',
      deviceId: 'GW20240003',
      ip: '192.168.1.103',
      port: 8080,
      floor: 2,
      status: 'offline',
      firmwareVersion: 'v2.3.0',
      createTime: '2024-01-01 10:00:00',
      updateTime: '2024-01-18 10:45:00'
    },
    {
      id: 4,
      gatewayName: '二楼网关B',
      deviceId: 'GW20240004',
      ip: '192.168.1.104',
      port: 8080,
      floor: 2,
      status: 'online',
      firmwareVersion: 'v2.3.0',
      createTime: '2024-01-01 10:00:00',
      updateTime: '2024-01-20 15:30:00',
      roomNumber: '201'
    },
    {
      id: 5,
      gatewayName: '三楼网关A',
      deviceId: 'GW20240005',
      ip: '192.168.1.105',
      port: 8080,
      floor: 3,
      status: 'fault',
      firmwareVersion: 'v2.3.0',
      createTime: '2024-01-01 10:00:00',
      updateTime: '2024-01-19 16:30:00'
    },
    {
      id: 6,
      gatewayName: '三楼网关B',
      deviceId: 'GW20240006',
      ip: '192.168.1.106',
      port: 8080,
      floor: 3,
      status: 'online',
      firmwareVersion: 'v2.3.0',
      createTime: '2024-01-01 10:00:00',
      updateTime: '2024-01-20 15:30:00',
      roomNumber: '301'
    }
  ]

  // 获取楼层列表
  const floors = computed(() => {
    const floorSet = new Set<number>()
    gatewayList.value.forEach((gateway) => floorSet.add(gateway.floor))
    return Array.from(floorSet).sort()
  })

  // 过滤后的网关列表
  const filteredGateways = computed(() => {
    let result = [...gatewayList.value]

    // 关键词搜索
    if (searchKeyword.value) {
      const keyword = searchKeyword.value.toLowerCase()
      result = result.filter(
        (gateway) =>
          gateway.gatewayName.toLowerCase().includes(keyword) ||
          gateway.deviceId.toLowerCase().includes(keyword) ||
          gateway.ip.toLowerCase().includes(keyword)
      )
    }

    // 状态筛选
    if (statusFilter.value) {
      result = result.filter((gateway) => gateway.status === statusFilter.value)
    }

    // 楼层筛选
    if (floorFilter.value) {
      result = result.filter((gateway) => gateway.floor === parseInt(floorFilter.value))
    }

    // 分页处理
    const start = (currentPage.value - 1) * pageSize.value
    const end = start + pageSize.value
    return result.slice(start, end)
  })

  // 统计数据
  const onlineGateways = computed(
    () => gatewayList.value.filter((g) => g.status === 'online').length
  )
  const offlineGateways = computed(
    () => gatewayList.value.filter((g) => g.status === 'offline').length
  )
  const faultGateways = computed(() => gatewayList.value.filter((g) => g.status === 'fault').length)
  const totalGateways = computed(() => gatewayList.value.length)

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

  // 初始化数据
  const initData = async () => {
    loading.value = true
    try {
      // 在实际项目中，这里应该调用API获取数据
      // const response = await GatewayService.getGatewayList({ page: currentPage.value, size: pageSize.value })
      // gatewayList.value = response.records || []

      // 使用模拟数据
      gatewayList.value = mockGatewayData
    } catch (error) {
      console.error('获取网关列表失败:', error)
      ElMessage.error('获取网关列表失败，请稍后重试')
    } finally {
      loading.value = false
    }
  }

  // 刷新状态
  const refreshStatus = async () => {
    await initData()
    ElMessage.success('网关状态已刷新')
  }

  // 搜索
  const handleSearch = () => {
    currentPage.value = 1
  }

  // 重置
  const handleReset = () => {
    searchKeyword.value = ''
    statusFilter.value = ''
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
  const handleViewDetail = (gateway: GatewayInfo) => {
    selectedGateway.value = { ...gateway }
    detailDialogVisible.value = true
  }

  // 重启网关
  const handleRestart = async (id: number) => {
    // 找到要重启的网关
    const gatewayToRestart = gatewayList.value.find((gateway) => gateway.id === id)
    if (gatewayToRestart) {
      selectedGateway.value = { ...gatewayToRestart }
    }

    ElMessageBox.confirm('确定要重启该网关吗？', '确认重启', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(async () => {
      try {
        loading.value = true
        // 在实际项目中，这里应该调用API重启网关
        // await GatewayService.restartGateway(id)

        // 模拟重启成功
        setTimeout(() => {
          ElMessage.success('网关重启成功')
          loading.value = false
        }, 1000)
      } catch (error) {
        console.error('重启网关失败:', error)
        ElMessage.error('重启网关失败，请稍后重试')
        loading.value = false
      }
    })
  }

  // 批量重启
  const handleRestartAll = () => {
    ElMessageBox.confirm('确定要重启所有在线网关吗？', '确认批量重启', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(() => {
      loading.value = true
      // 模拟批量重启
      setTimeout(() => {
        ElMessage.success('批量重启操作已发起，请等待执行完成')
        loading.value = false
      }, 1500)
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
  .gateway-status-container {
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

  .gateway-list {
    margin-bottom: 20px;
  }

  .pagination-container {
    display: flex;
    justify-content: flex-end;
    padding-top: 10px;
  }

  /* 详情对话框样式 */
  .gateway-detail {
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
</style>
