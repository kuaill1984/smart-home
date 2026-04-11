<template>
  <div class="device-management-container">
    <div class="search-filter">
      <el-input
        v-model="searchForm.keyword"
        placeholder="搜索设备名称/设备ID"
        prefix-icon="el-icon-search"
        class="search-input"
      />
      <el-select v-model="searchForm.deviceType" placeholder="设备类型" class="filter-select">
        <el-option label="全部" value="" />
        <el-option label="灯光" value="light" />
        <el-option label="空调" value="airConditioner" />
        <el-option label="电视" value="tv" />
        <el-option label="窗帘" value="curtain" />
        <el-option label="其他" value="other" />
      </el-select>
      <el-select v-model="searchForm.status" placeholder="设备状态" class="filter-select">
        <el-option label="全部" value="" />
        <el-option label="在线" value="online" />
        <el-option label="离线" value="offline" />
        <el-option label="故障" value="fault" />
      </el-select>
      <el-button type="primary" @click="handleSearch" icon="el-icon-search">搜索</el-button>
      <el-button @click="handleReset">重置</el-button>
    </div>

    <div class="device-table">
      <el-table v-loading="loading" :data="deviceList.records" border style="width: 100%">
        <el-table-column prop="id" label="设备ID" width="80" />
        <el-table-column prop="deviceName" label="设备名称" />
        <el-table-column prop="deviceType" label="设备类型" width="120">
          <template v-slot:default="scope">{{ getDeviceTypeText(scope.row.deviceType) }}</template>
        </el-table-column>
        <el-table-column prop="deviceId" label="设备ID" />
        <el-table-column prop="roomNumber" label="所属房间" />
        <el-table-column prop="gatewayName" label="所属网关" />
        <el-table-column prop="status" label="状态" width="100">
          <template v-slot:default="scope">
            <el-tag :type="getStatusType(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="firmwareVersion" label="固件版本" width="100" />
        <el-table-column prop="updateTime" label="更新时间" width="180" />
        <el-table-column label="操作" width="220" fixed="right">
          <template v-slot:default="scope">
            <el-button type="primary" size="small" @click="viewDeviceStatus(scope.row.id)"
              >查看状态</el-button
            >
            <el-button
              :type="
                deviceStatus?.id === scope.row.id && deviceStatus.powerStatus === 'on'
                  ? 'default'
                  : 'success'
              "
              size="small"
              @click="controlDevice(scope.row.id, 'on')"
              :disabled="
                scope.row.status !== 'online' ||
                (deviceStatus?.id === scope.row.id && deviceStatus.powerStatus === 'on')
              "
            >
              开启
            </el-button>
            <el-button
              :type="
                deviceStatus?.id === scope.row.id && deviceStatus.powerStatus === 'off'
                  ? 'default'
                  : 'danger'
              "
              size="small"
              @click="controlDevice(scope.row.id, 'off')"
              :disabled="
                scope.row.status !== 'online' ||
                (deviceStatus?.id === scope.row.id && deviceStatus.powerStatus === 'off')
              "
            >
              关闭
            </el-button>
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
        :total="deviceList.total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <!-- 设备状态对话框 -->
    <el-dialog title="设备状态详情" v-model="statusDialogVisible" width="600px">
      <div v-if="deviceStatus" class="device-status-detail">
        <div class="status-item">
          <span class="label">设备ID：</span>
          <span class="value">{{ deviceStatus.id }}</span>
        </div>
        <div class="status-item">
          <span class="label">状态：</span>
          <el-tag :type="getStatusType(deviceStatus.status)">{{
            getStatusText(deviceStatus.status)
          }}</el-tag>
        </div>
        <div class="status-item">
          <span class="label">电源状态：</span>
          <el-tag :type="deviceStatus.powerStatus === 'on' ? 'success' : 'warning'">
            {{ deviceStatus.powerStatus === 'on' ? '开启' : '关闭' }}
          </el-tag>
        </div>
        <div class="status-item" v-if="deviceStatus.currentValue !== undefined">
          <span class="label">当前值：</span>
          <span class="value">{{ deviceStatus.currentValue }}</span>
        </div>
        <div class="status-item">
          <span class="label">最后操作时间：</span>
          <span class="value">{{ deviceStatus.lastOperationTime }}</span>
        </div>
        <div class="status-item" v-if="deviceStatus.errorCode">
          <span class="label">错误代码：</span>
          <span class="value error">{{ deviceStatus.errorCode }}</span>
        </div>
        <div class="status-item" v-if="deviceStatus.errorMessage">
          <span class="label">错误信息：</span>
          <span class="value error">{{ deviceStatus.errorMessage }}</span>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button @click="statusDialogVisible = false">关闭</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script lang="ts">
  // @ts-nocheck
  import { defineComponent, ref, onMounted } from 'vue'
  import { DeviceService } from '../../../api/mock-roomapi'
  import { ElMessage } from 'element-plus'

  export default defineComponent({
    name: 'DeviceManagement',
    setup() {
      const loading = ref(false)
      const searchForm = ref({
        keyword: '',
        deviceType: '',
        status: ''
      })
      const deviceList = ref<{
        records: Array<{
          id: string
          deviceName: string
          deviceType: string
          deviceId: string
          roomNumber: string
          gatewayName: string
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
      const deviceStatus = ref<{
        id: string
        powerStatus: string
        status?: string
        powerStatusText?: string
        connectStatus?: string
        connectStatusText?: string
        currentValue?: any
        lastOperationTime?: string
        errorCode?: string
        errorMessage?: string
      } | null>(null)

      // 获取设备列表
      const getDeviceList = async () => {
        loading.value = true
        try {
          const params = {
            current: pagination.value.current,
            size: pagination.value.size,
            keyword: searchForm.value.keyword,
            deviceType: searchForm.value.deviceType || undefined,
            status: searchForm.value.status || undefined
          }
          const res = await DeviceService.getDeviceList(params)
          deviceList.value = res
        } catch (error) {
          console.error('获取设备列表失败:', error)
        } finally {
          loading.value = false
        }
      }

      // 搜索
      const handleSearch = () => {
        pagination.value.current = 1
        getDeviceList()
      }

      // 重置
      const handleReset = () => {
        searchForm.value = {
          keyword: '',
          deviceType: '',
          status: ''
        }
        handleSearch()
      }

      // 分页大小改变
      const handleSizeChange = (size: number) => {
        pagination.value.size = size
        getDeviceList()
      }

      // 当前页改变
      const handleCurrentChange = (current: number) => {
        pagination.value.current = current
        getDeviceList()
      }

      // 查看设备状态
      const viewDeviceStatus = async (id: number) => {
        try {
          const res = await DeviceService.getDeviceStatus(id)
          deviceStatus.value = res
          statusDialogVisible.value = true
        } catch (error) {
          console.error('获取设备状态失败:', error)
        }
      }

      // 控制设备
      const controlDevice = async (id: string | number, action: 'on' | 'off') => {
        try {
          await DeviceService.controlDevice({ id, action })
          ElMessage.success(`${action === 'on' ? '开启' : '关闭'}命令已发送`)
          // 更新当前设备状态
          if (deviceStatus.value && deviceStatus.value.id === id) {
            deviceStatus.value.powerStatus = action
          }
          getDeviceList()
        } catch (error) {
          console.error(`${action === 'on' ? '开启' : '关闭'}设备失败:`, error)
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

      // 获取设备类型文本
      const getDeviceTypeText = (type: string) => {
        const typeMap: Record<string, string> = {
          light: '灯光',
          airConditioner: '空调',
          tv: '电视',
          curtain: '窗帘',
          other: '其他'
        }
        return typeMap[type] || type
      }

      onMounted(() => {
        getDeviceList()
      })

      return {
        loading,
        searchForm,
        deviceList,
        pagination,
        statusDialogVisible,
        deviceStatus,
        handleSearch,
        handleReset,
        handleSizeChange,
        handleCurrentChange,
        viewDeviceStatus,
        controlDevice,
        getStatusType,
        getStatusText,
        getDeviceTypeText
      }
    }
  })
</script>

<style scoped>
  .device-management-container {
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

  .device-table {
    margin-bottom: 20px;
  }

  .pagination-container {
    display: flex;
    justify-content: flex-end;
  }

  .device-status-detail {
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

  .status-item .value.error {
    color: #f56c6c;
  }
</style>
