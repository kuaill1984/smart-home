<template>
  <div class="gateway-management-container">
    <div class="search-filter">
      <el-input
        v-model="searchForm.keyword"
        placeholder="搜索网关名称/设备ID/IP"
        prefix-icon="el-icon-search"
        class="search-input"
      />
      <el-select v-model="searchForm.floor" placeholder="选择楼层" class="filter-select">
        <el-option label="全部" value="" />
        <el-option v-for="floor in floors" :key="floor" :label="`${floor}层`" :value="floor" />
      </el-select>
      <el-select v-model="searchForm.status" placeholder="网关状态" class="filter-select">
        <el-option label="全部" value="" />
        <el-option label="在线" value="online" />
        <el-option label="离线" value="offline" />
        <el-option label="故障" value="fault" />
      </el-select>
      <el-button type="primary" @click="handleSearch" icon="el-icon-search">搜索</el-button>
      <el-button @click="handleReset">重置</el-button>
    </div>

    <div class="gateway-table">
      <el-table v-loading="loading" :data="gatewayList.records" border style="width: 100%">
        <el-table-column prop="id" label="网关ID" width="80" />
        <el-table-column prop="gatewayName" label="网关名称" />
        <el-table-column prop="deviceId" label="设备ID" />
        <el-table-column prop="ip" label="IP地址" />
        <el-table-column prop="port" label="端口" width="80" />
        <el-table-column prop="floor" label="楼层" width="80">
          <template #default="scope">
            <span v-if="scope.row">{{ scope.row?.floor }}层</span>
          </template>
        </el-table-column>
        <el-table-column prop="roomNumber" label="所属房间" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag v-if="scope.row" :type="getStatusType(scope.row?.status || '')">
              {{ getStatusText(scope.row?.status || '') }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="firmwareVersion" label="固件版本" width="100" />
        <el-table-column prop="updateTime" label="更新时间" width="180" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <el-button
              type="primary"
              size="small"
              @click="viewGatewayStatus(scope.row?.id || 0)"
              v-if="scope.row"
              >查看状态</el-button
            >
            <el-button
              type="warning"
              size="small"
              @click="restartGateway(scope.row?.id || 0)"
              :disabled="scope.row?.status === 'offline'"
              v-if="scope.row"
              >重启</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="pagination-container">
      <el-pagination
        v-model:current-page="pagination.current"
        v-model:page-size="pagination.size"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="gatewayList.total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <!-- 网关状态对话框 -->
    <el-dialog title="网关状态详情" v-model="statusDialogVisible" width="600px">
      <div v-if="gatewayStatus" class="gateway-status-detail">
        <div class="status-item">
          <span class="label">网关ID：</span>
          <span class="value">{{ gatewayStatus.id }}</span>
        </div>
        <div class="status-item">
          <span class="label">状态：</span>
          <el-tag :type="getStatusType(gatewayStatus.status)">{{
            getStatusText(gatewayStatus.status)
          }}</el-tag>
        </div>
        <div class="status-item">
          <span class="label">最后在线时间：</span>
          <span class="value">{{ gatewayStatus.lastOnlineTime }}</span>
        </div>
        <div class="status-item">
          <span class="label">信号强度：</span>
          <span class="value">{{ gatewayStatus.signalStrength }}%</span>
        </div>
        <div class="status-item">
          <span class="label">CPU使用率：</span>
          <span class="value">{{ gatewayStatus.cpuUsage }}%</span>
        </div>
        <div class="status-item">
          <span class="label">内存使用率：</span>
          <span class="value">{{ gatewayStatus.memoryUsage }}%</span>
        </div>
        <div class="status-item">
          <span class="label">上传速度：</span>
          <span class="value">{{ gatewayStatus.networkSpeed.upload }} KB/s</span>
        </div>
        <div class="status-item">
          <span class="label">下载速度：</span>
          <span class="value">{{ gatewayStatus.networkSpeed.download }} KB/s</span>
        </div>
        <div class="status-item">
          <span class="label">连接设备数：</span>
          <span class="value">{{ gatewayStatus.connectedDevices }}个</span>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button @click="statusDialogVisible = false">关闭</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
  // @ts-nocheck - 跳过此文件的类型检查
  import { ref, onMounted } from 'vue'
  import { ElMessage } from 'element-plus'
  import { GatewayService } from '@/api/mock-roomapi'

  const loading = ref(false)
  const searchForm = ref({
    keyword: '',
    floor: '',
    status: ''
  })
  const floors = ref<number[]>([])
  const gatewayList = ref<{
    records: Array<{
      id: number
      gatewayName: string
      deviceId: string
      ip: string
      port: number
      floor: number
      roomNumber: string
      status: string
      firmwareVersion: string
      updateTime: string
    }>
    current: number
    size: number
    total: number
  }>({
    records: [],
    current: 1,
    size: 10,
    total: 0
  })
  const pagination = ref({
    current: 1,
    size: 10
  })
  const statusDialogVisible = ref(false)
  const gatewayStatus = ref<{
    id: number
    status: string
    ip: string
    port: number
    cpuUsage: number
    memoryUsage: number
    uptime: string
    lastHeartbeatTime: string
    lastOnlineTime: string
    signalStrength: number
    networkSpeed: { upload: number; download: number }
    connectedDevices: number
  } | null>(null)

  // 初始化楼层数据
  const initFloors = () => {
    floors.value = Array.from({ length: 20 }, (_, i) => i + 1)
  }

  // 获取网关列表
  const getGatewayList = async () => {
    loading.value = true
    try {
      const params = {
        current: pagination.value.current,
        size: pagination.value.size,
        keyword: searchForm.value.keyword,
        floor: searchForm.value.floor || undefined,
        status: searchForm.value.status || undefined
      }
      const res = await GatewayService.getGatewayList(params)
      gatewayList.value = res
    } catch (error) {
      console.error('获取网关列表失败:', error)
    } finally {
      loading.value = false
    }
  }

  // 搜索
  const handleSearch = () => {
    pagination.value.current = 1
    getGatewayList()
  }

  // 重置
  const handleReset = () => {
    searchForm.value = {
      keyword: '',
      floor: '',
      status: ''
    }
    handleSearch()
  }

  // 分页大小改变
  const handleSizeChange = (size: number) => {
    pagination.value.size = size
    getGatewayList()
  }

  // 当前页改变
  const handleCurrentChange = (current: number) => {
    pagination.value.current = current
    getGatewayList()
  }

  // 查看网关状态
  const viewGatewayStatus = async (id: number) => {
    try {
      const res = await GatewayService.getGatewayStatus(id)
      gatewayStatus.value = res
      statusDialogVisible.value = true
    } catch (error) {
      console.error('获取网关状态失败:', error)
    }
  }

  // 重启网关
  const restartGateway = async (id: number) => {
    try {
      await GatewayService.restartGateway(id)
      ElMessage.success('重启命令已发送')
      getGatewayList()
    } catch (error) {
      console.error('重启网关失败:', error)
    }
  }

  // 获取状态标签类型
  const getStatusType = (status: string) => {
    switch (status) {
      case 'online':
        return 'success'
      case 'offline':
        return 'info'
      case 'fault':
        return 'danger'
      default:
        return 'info'
    }
  }

  // 获取状态文本
  const getStatusText = (status: string) => {
    switch (status) {
      case 'online':
        return '在线'
      case 'offline':
        return '离线'
      case 'fault':
        return '故障'
      default:
        return status
    }
  }

  onMounted(() => {
    initFloors()
    getGatewayList()
  })
</script>

<style scoped>
  .gateway-management-container {
    padding: 20px;
    background-color: #fff;
    min-height: 100vh;
  }

  .page-header {
    margin-bottom: 20px;
  }

  .page-header h2 {
    margin: 0;
    font-size: 20px;
    font-weight: 500;
  }

  .page-header p {
    margin: 5px 0 0 0;
    color: #606266;
    font-size: 14px;
  }

  .search-filter {
    margin-bottom: 20px;
    display: flex;
    gap: 12px;
    align-items: center;
  }

  .search-input {
    width: 280px;
  }

  .filter-select {
    width: 150px;
  }

  .gateway-table {
    margin-bottom: 20px;
  }

  .pagination-container {
    display: flex;
    justify-content: flex-end;
  }

  .gateway-status-detail {
    padding: 10px 0;
  }

  .status-item {
    display: flex;
    margin-bottom: 12px;
    align-items: center;
  }

  .status-item:last-child {
    margin-bottom: 0;
  }

  .status-item .label {
    width: 120px;
    color: #606266;
  }

  .status-item .value {
    flex: 1;
    color: #303133;
  }
</style>
