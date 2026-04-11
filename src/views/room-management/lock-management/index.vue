<template>
  <div class="lock-management-container">
    <div class="search-filter">
      <el-input
        v-model="searchForm.keyword"
        placeholder="搜索门锁名称/门锁ID/房间号"
        prefix-icon="el-icon-search"
        class="search-input"
      />
      <el-select v-model="searchForm.status" placeholder="门锁状态" class="filter-select">
        <el-option label="全部" value="" />
        <el-option label="在线" value="online" />
        <el-option label="离线" value="offline" />
        <el-option label="故障" value="fault" />
      </el-select>
      <el-select v-model="searchForm.lockStatus" placeholder="锁状态" class="filter-select">
        <el-option label="全部" value="" />
        <el-option label="已锁定" value="locked" />
        <el-option label="已解锁" value="unlocked" />
      </el-select>
      <el-button type="primary" @click="handleSearch" icon="el-icon-search">搜索</el-button>
      <el-button @click="handleReset">重置</el-button>
    </div>

    <div class="lock-table">
      <el-table v-loading="loading" :data="lockList.records" border style="width: 100%">
        <el-table-column prop="id" label="门锁ID" width="80" />
        <el-table-column prop="lockName" label="门锁名称" />
        <el-table-column prop="lockId" label="设备ID" />
        <el-table-column prop="roomNumber" label="所属房间" />
        <el-table-column prop="gatewayName" label="所属网关" />
        <el-table-column prop="status" label="状态" width="120">
          <template v-slot:default="scope">
            <el-tag :type="getStatusType(scope.row.status)">{{
              getStatusText(scope.row.status)
            }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="lockStatus" label="门锁状态" width="120">
          <template v-slot:default="{ row }">
            <el-tag :type="lockStatusMap[row.id] === 'locked' ? 'success' : 'warning'">
              {{ lockStatusMap[row.id] === 'locked' ? '已锁定' : '已解锁' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="batteryLevel" label="电池电量" width="120">
          <template v-slot:default="scope">
            <el-progress
              :percentage="scope.row.batteryLevel"
              :status="getBatteryStatus(scope.row.batteryLevel)"
              :stroke-width="8"
              text-inside
            />
          </template>
        </el-table-column>
        <el-table-column prop="firmwareVersion" label="固件版本" width="100" />
        <el-table-column prop="updateTime" label="更新时间" width="180" />
        <el-table-column label="操作" width="180" fixed="right">
          <template v-slot:default="scope">
            <el-button type="primary" size="small" @click="viewLockStatus(scope.row.id)"
              >查看状态</el-button
            >
            <el-button
              type="success"
              size="small"
              @click="unlockDoor(scope.row.id)"
              :disabled="
                scope.row.status !== 'online' ||
                (lockStatusMap[scope.row.id] === 'unlocked' && !forceUnlock)
              "
            >
              远程开锁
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
        :total="lockList.total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <!-- 门锁状态对话框 -->
    <el-dialog title="门锁状态详情" v-model="statusDialogVisible" width="600px">
      <div v-if="lockStatus" class="lock-status-detail">
        <div class="status-item">
          <span class="label">门锁ID：</span>
          <span class="value">{{ lockStatus.id }}</span>
        </div>
        <div class="status-item">
          <span class="label">状态：</span>
          <el-tag :type="lockStatus ? getStatusType(lockStatus.status) : 'info'">{{
            lockStatus ? getStatusText(lockStatus.status) : '-'
          }}</el-tag>
        </div>
        <div class="status-item">
          <span class="label">锁状态：</span>
          <el-tag
            :type="
              lockStatus &&
              (String(lockStatus.lockStatus) === '1' || lockStatus.lockStatus === 'locked')
                ? 'success'
                : 'warning'
            "
          >
            {{
              lockStatus &&
              (String(lockStatus.lockStatus) === '1' || lockStatus.lockStatus === 'locked')
                ? '已锁定'
                : '已解锁'
            }}
          </el-tag>
        </div>
        <div class="status-item">
          <span class="label">电池电量：</span>
          <span class="value">
            {{ lockStatus?.batteryLevel || 0 }}%
            <el-progress
              :percentage="lockStatus?.batteryLevel || 0"
              :status="getBatteryStatus(lockStatus?.batteryLevel || 0)"
              :stroke-width="8"
              :width="80"
            />
          </span>
        </div>
        <div class="status-item">
          <span class="label">最后开锁时间：</span>
          <span class="value">{{ lockStatus?.lastUnlockTime || '-' }}</span>
        </div>
        <div class="status-item" v-if="lockStatus?.lastUnlockUser">
          <span class="label">最后开锁人：</span>
          <span class="value">{{ lockStatus?.lastUnlockUser || '-' }}</span>
        </div>
        <div class="status-item" v-if="lockStatus?.errorCode">
          <span class="label">错误代码：</span>
          <span class="value error">{{ lockStatus?.errorCode || '-' }}</span>
        </div>
        <div class="status-item" v-if="lockStatus?.errorMessage">
          <span class="label">错误信息：</span>
          <span class="value error">{{ lockStatus?.errorMessage || '-' }}</span>
        </div>
      </div>
      <template v-slot:footer>
        <div class="dialog-footer">
          <el-button @click="statusDialogVisible = false">关闭</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 远程开锁确认对话框 -->
    <el-dialog title="远程开锁确认" v-model="unlockConfirmVisible" width="400px">
      <div class="unlock-confirm-content">
        <p class="warning-text"
          >确定要为门锁 <strong>{{ currentLockId }}</strong> 执行远程开锁操作吗？</p
        >
        <p class="tips-text">此操作将直接打开门锁，请确保当前环境安全！</p>
        <el-input
          v-model="unlockReason"
          type="textarea"
          placeholder="请输入开锁原因（选填）"
          :rows="3"
          class="reason-input"
        />
      </div>
      <template v-slot:footer>
        <div class="dialog-footer">
          <el-button @click="unlockConfirmVisible = false">取消</el-button>
          <el-button type="success" @click="confirmUnlock">确认开锁</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts">
  import { defineComponent, ref, onMounted, reactive } from 'vue'
  import { ElMessage } from 'element-plus'
  import { LockService } from '@/api/mock-roomapi'

  // 定义扩展的门锁信息类型，与mock中的类型保持一致
  interface ExtendedLockInfo {
    id: number
    lockName: string
    lockId: string
    roomId?: number
    roomNumber?: string
    gatewayId?: number
    gatewayName?: string
    status: string
    lockStatus?: string
    batteryLevel: number
    firmwareVersion: string
    createTime: string
    updateTime: string
    floor?: number
    doorStatus?: string
  }

  export default defineComponent({
    name: 'LockManagement',
    setup() {
      const loading = ref(false)
      const searchForm = ref({
        keyword: '',
        status: '',
        lockStatus: ''
      })
      const lockList = ref<{
        records: ExtendedLockInfo[]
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
      const lockStatus = ref<{
        id: number
        status: string
        lockStatus: 'locked' | 'unlocked'
        batteryLevel: number
        lastUnlockTime: string
        lastUnlockUser?: string
        errorCode?: string
        errorMessage?: string
      } | null>(null)
      const unlockConfirmVisible = ref(false)
      const currentLockId = ref<number | string>('')
      const unlockReason = ref('')
      const forceUnlock = ref(false)
      const lockStatusMap = reactive<Record<number, 'locked' | 'unlocked'>>({})

      // 获取门锁列表
      const getLockList = async () => {
        loading.value = true
        try {
          const params = {
            current: pagination.value.current,
            size: pagination.value.size,
            keyword: searchForm.value.keyword,
            status: searchForm.value.status || undefined,
            lockStatus: searchForm.value.lockStatus || undefined
          }
          const res = await LockService.getLockList(params)
          // 使用类型断言处理ExtendedLockInfo类型兼容性问题
          lockList.value = res as unknown as typeof lockList.value

          // 获取每个门锁的状态信息以显示锁状态
          for (const lock of lockList.value.records) {
            try {
              const status = await LockService.getLockStatus(lock.id)
              lockStatusMap[lock.id] = status.lockStatus
            } catch (error) {
              console.error(`获取门锁${lock.id}状态失败:`, error)
            }
          }
        } catch (error) {
          console.error('获取门锁列表失败:', error)
        } finally {
          loading.value = false
        }
      }

      // 搜索
      const handleSearch = () => {
        pagination.value.current = 1
        getLockList()
      }

      // 重置
      const handleReset = () => {
        searchForm.value = {
          keyword: '',
          status: '',
          lockStatus: ''
        }
        handleSearch()
      }

      // 分页大小改变
      const handleSizeChange = (size: number) => {
        pagination.value.size = size
        getLockList()
      }

      // 当前页改变
      const handleCurrentChange = (current: number) => {
        pagination.value.current = current
        getLockList()
      }

      // 查看门锁状态
      const viewLockStatus = async (id: number) => {
        try {
          const res = await LockService.getLockStatus(id)
          lockStatus.value = res
          statusDialogVisible.value = true
        } catch (error) {
          console.error('获取门锁状态失败:', error)
        }
      }

      // 远程开锁（打开确认对话框）
      const unlockDoor = (id: number) => {
        currentLockId.value = id.toString()
        unlockReason.value = ''
        unlockConfirmVisible.value = true
      }

      // 确认开锁
      const confirmUnlock = async () => {
        try {
          // 记录开锁原因（在实际应用中可能需要调用专门的API）
          if (unlockReason.value) {
            console.log(`门锁${currentLockId.value}开锁原因:`, unlockReason.value)
          }

          await LockService.unlockDoor(parseInt(String(currentLockId.value)))
          ElMessage.success('远程开锁命令已发送')

          // 更新锁状态
          if (lockStatusMap[parseInt(String(currentLockId.value))]) {
            lockStatusMap[parseInt(String(currentLockId.value))] = 'unlocked'
          }

          // 3秒后自动刷新列表
          setTimeout(() => {
            getLockList()
          }, 3000)

          unlockConfirmVisible.value = false
        } catch (error) {
          console.error('远程开锁失败:', error)
          ElMessage.error('远程开锁失败，请稍后重试')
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

      // 获取电池状态
      const getBatteryStatus = (level: number) => {
        if (level > 20) return 'success'
        if (level > 10) return 'warning'
        return 'exception'
      }

      onMounted(() => {
        getLockList()
      })

      return {
        loading,
        searchForm,
        lockList,
        pagination,
        statusDialogVisible,
        lockStatus,
        unlockConfirmVisible,
        currentLockId,
        unlockReason,
        forceUnlock,
        lockStatusMap,
        handleSearch,
        handleReset,
        handleSizeChange,
        handleCurrentChange,
        viewLockStatus,
        unlockDoor,
        confirmUnlock,
        getStatusType,
        getStatusText,
        getBatteryStatus
      }
    }
  })
</script>

<style scoped>
  .lock-management-container {
    min-height: 100vh;
    padding: 20px;
    background-color: #fff;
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
    margin: 5px 0 0;
    font-size: 14px;
    color: #606266;
  }

  .search-filter {
    display: flex;
    gap: 12px;
    align-items: center;
    margin-bottom: 20px;
  }

  .search-input {
    width: 280px;
  }

  .filter-select {
    width: 150px;
  }

  .lock-table {
    margin-bottom: 20px;
  }

  .pagination-container {
    display: flex;
    justify-content: flex-end;
  }

  .battery-indicator {
    display: flex;
    gap: 8px;
    align-items: center;
  }

  .battery-text {
    min-width: 35px;
  }

  .lock-status-detail {
    padding: 10px 0;
  }

  .status-item {
    display: flex;
    align-items: center;
    margin-bottom: 12px;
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

  .unlock-confirm-content {
    padding: 10px 0;
  }

  .warning-text {
    font-weight: 500;
    color: #e6a23c;
  }

  .tips-text {
    margin-top: 8px;
    font-size: 14px;
    color: #909399;
  }

  .reason-input {
    margin-top: 12px;
  }
</style>
