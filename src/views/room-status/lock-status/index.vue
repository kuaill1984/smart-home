<template>
  <div class="lock-status-container">
    <div class="page-header">
      <h2>门锁状态</h2>
      <div class="header-actions">
        <el-button type="primary" @click="refreshStatus">刷新</el-button>
        <el-button @click="handleBatchOperation">批量操作</el-button>
      </div>
    </div>

    <div class="search-filter">
      <el-input
        v-model="searchKeyword"
        placeholder="搜索房间号/门锁ID/门锁名称"
        prefix-icon="el-icon-search"
        class="search-input"
      />
      <el-select v-model="statusFilter" placeholder="门锁状态" class="filter-select">
        <el-option label="全部" value="" />
        <el-option label="正常" value="normal" />
        <el-option label="故障" value="fault" />
        <el-option label="低电量" value="lowBattery" />
      </el-select>
      <el-select v-model="doorStatusFilter" placeholder="门状态" class="filter-select">
        <el-option label="全部" value="" />
        <el-option label="开门" value="open" />
        <el-option label="关门" value="close" />
      </el-select>
      <el-select v-model="floorFilter" placeholder="楼层" class="filter-select">
        <el-option label="全部" value="" />
        <el-option v-for="floor in floors" :key="floor" :label="`${floor}楼`" :value="floor" />
      </el-select>
      <el-button type="primary" @click="handleSearch" icon="el-icon-search">搜索</el-button>
      <el-button @click="handleReset">重置</el-button>
    </div>

    <div class="status-summary">
      <div class="summary-card summary-card-normal">
        <div class="summary-title">正常</div>
        <div class="summary-value">{{ normalLocks }}</div>
      </div>
      <div class="summary-card summary-card-fault">
        <div class="summary-title">故障</div>
        <div class="summary-value">{{ faultLocks }}</div>
      </div>
      <div class="summary-card summary-card-low-battery">
        <div class="summary-title">低电量</div>
        <div class="summary-value">{{ lowBatteryLocks }}</div>
      </div>
      <div class="summary-card summary-card-total">
        <div class="summary-title">总计</div>
        <div class="summary-value">{{ totalLocks }}</div>
      </div>
    </div>

    <div class="lock-list">
      <el-table v-loading="loading" :data="filteredLocks" border style="width: 100%">
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="lockName" label="门锁名称" />
        <el-table-column prop="lockId" label="门锁ID" />
        <el-table-column prop="roomNumber" label="房间号" width="100" />
        <el-table-column prop="floor" label="楼层" width="80">
          <template #default="scope"> {{ scope.row?.floor }}楼 </template>
        </el-table-column>
        <el-table-column prop="lockStatus" label="门锁状态" width="120">
          <template #default="scope">
            <el-tag v-if="scope.row" :type="getStatusType(scope.row?.lockStatus || '')">
              {{ getLockStatusText(scope.row?.lockStatus || '') }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="doorStatus" label="门状态" width="100">
          <template #default="scope">
            <el-tag v-if="scope.row" :type="getDoorStatusType(scope.row?.doorStatus || '')">
              {{ getDoorStatusText(scope.row?.doorStatus || '') }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="batteryLevel" label="电池电量" width="100">
          <template #default="scope">
            <el-progress
              v-if="scope.row"
              :percentage="scope.row.batteryLevel"
              :stroke-width="8"
              :show-text="false"
            >
              <span>{{ scope.row.batteryLevel }}%</span>
            </el-progress>
          </template>
        </el-table-column>
        <el-table-column prop="lastOperationTime" label="最后操作时间" width="180" />
        <el-table-column prop="firmwareVersion" label="固件版本" width="120" />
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
              @click="handleUnlock(scope.row.id)"
              type="text"
              size="small"
              :disabled="scope.row?.lockStatus === 'fault'"
              v-if="scope.row"
              >解锁</el-button
            >
            <el-button @click="handleRecord(scope.row.id)" type="text" size="small" v-if="scope.row"
              >记录</el-button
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
        :total="filteredLocks.length"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <!-- 门锁详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      :title="`门锁 ${selectedLock?.lockName} 详情`"
      width="600px"
    >
      <div class="lock-detail" v-if="selectedLock">
        <div class="detail-row">
          <div class="detail-item">
            <span class="detail-label">门锁名称:</span>
            <span class="detail-value">{{ selectedLock.lockName }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">门锁ID:</span>
            <span class="detail-value">{{ selectedLock.lockId }}</span>
          </div>
        </div>
        <div class="detail-row">
          <div class="detail-item">
            <span class="detail-label">房间号:</span>
            <span class="detail-value">{{ selectedLock.roomNumber }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">楼层:</span>
            <span class="detail-value">{{ selectedLock.floor }}楼</span>
          </div>
        </div>
        <div class="detail-row">
          <div class="detail-item">
            <span class="detail-label">门锁状态:</span>
            <el-tag :type="getStatusType(selectedLock?.lockStatus || '')">
              {{ getLockStatusText(selectedLock?.lockStatus || '') }}
            </el-tag>
          </div>
          <div class="detail-item">
            <span class="detail-label">门状态:</span>
            <el-tag :type="getDoorStatusType(selectedLock?.doorStatus || '')">
              {{ getDoorStatusText(selectedLock?.doorStatus || '') }}
            </el-tag>
          </div>
        </div>
        <div class="detail-row">
          <div class="detail-item">
            <span class="detail-label">电池电量:</span>
            <el-progress :percentage="selectedLock.batteryLevel" :stroke-width="8"></el-progress>
          </div>
          <div class="detail-item">
            <span class="detail-label">最后操作时间:</span>
            <span class="detail-value">{{ selectedLock.lastOperationTime }}</span>
          </div>
        </div>
        <div class="detail-row">
          <div class="detail-item">
            <span class="detail-label">固件版本:</span>
            <span class="detail-value">{{ selectedLock.firmwareVersion }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">MAC地址:</span>
            <span class="detail-value">{{ selectedLock.macAddress }}</span>
          </div>
        </div>
        <div class="detail-row">
          <div class="detail-item">
            <span class="detail-label">创建时间:</span>
            <span class="detail-value">{{ selectedLock.createTime }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">更新时间:</span>
            <span class="detail-value">{{ selectedLock.updateTime }}</span>
          </div>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 开锁确认对话框 -->
    <el-dialog v-model="unlockDialogVisible" title="远程开锁" width="400px">
      <div class="unlock-dialog">
        <p>确定要对该门锁执行远程开锁操作吗？</p>
        <div v-if="unlockLockId">
          <p class="unlock-tip">请确认操作权限，该操作将记录到系统日志中。</p>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="unlockDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmUnlock">确认开锁</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 操作记录对话框 -->
    <el-dialog
      v-model="recordDialogVisible"
      :title="`门锁操作记录 - 房间 ${recordRoomNumber}`"
      width="800px"
      :fullscreen="isFullscreen"
    >
      <div class="record-dialog">
        <div class="record-search">
          <el-input
            v-model="recordSearchKeyword"
            placeholder="搜索操作类型/操作员"
            prefix-icon="el-icon-search"
            class="record-search-input"
          />
          <el-date-picker
            v-model="recordDateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            class="record-date-picker"
          />
          <el-button type="primary" @click="searchRecords" icon="el-icon-search">搜索</el-button>
          <el-button @click="resetRecordSearch">重置</el-button>
        </div>

        <el-table v-loading="recordLoading" :data="lockRecords" border style="width: 100%">
          <el-table-column prop="id" label="ID" width="80" />
          <el-table-column prop="operationType" label="操作类型" width="120">
            <template #default="scope">
              <el-tag v-if="scope.row" :type="getOperationTypeTag(scope.row?.operationType || '')">
                {{ getOperationTypeText(scope.row?.operationType || '') }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="operator" label="操作员" width="120" />
          <el-table-column prop="operationTime" label="操作时间" width="180" />
          <el-table-column prop="result" label="结果" width="100">
            <template #default="scope">
              <el-tag
                v-if="scope.row"
                :type="scope.row?.result === 'success' ? 'success' : 'danger'"
              >
                {{ scope.row?.result === 'success' ? '成功' : '失败' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="remark" label="备注" />
        </el-table>

        <div class="record-pagination">
          <el-pagination
            v-model:current-page="recordCurrentPage"
            v-model:page-size="recordPageSize"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            :total="lockRecords.length"
            @size-change="handleRecordSizeChange"
            @current-change="handleRecordCurrentChange"
          />
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="recordDialogVisible = false">关闭</el-button>
          <el-button @click="isFullscreen = !isFullscreen">{{
            isFullscreen ? '退出全屏' : '全屏查看'
          }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed, onMounted, onActivated } from 'vue'
  import { ElMessage, ElTag } from 'element-plus'
  import type { LockInfo, LockOperationRecord } from '@/types/room'

  const loading = ref(false)
  const currentPage = ref(1)
  const pageSize = ref(10)
  const searchKeyword = ref('')
  const statusFilter = ref('')
  const doorStatusFilter = ref('')
  const floorFilter = ref('')
  const detailDialogVisible = ref(false)
  const unlockDialogVisible = ref(false)
  const recordDialogVisible = ref(false)
  const selectedLock = ref<LockInfo | null>(null)
  const unlockLockId = ref<number | null>(null)
  const recordRoomNumber = ref('')
  const isFullscreen = ref(false)

  // 操作记录相关数据
  const lockRecords = ref<LockOperationRecord[]>([])
  const recordLoading = ref(false)
  const recordCurrentPage = ref(1)
  const recordPageSize = ref(10)
  const recordSearchKeyword = ref('')
  const recordDateRange = ref<[string, string] | undefined>()

  // 模拟数据 - 在实际环境中应从API获取
  const mockLockData: LockInfo[] = [
    {
      id: 1,
      lockName: '8101房间门锁',
      lockId: 'LCK20240001',
      roomNumber: '8101',
      floor: 1,
      lockStatus: 'normal',
      doorStatus: 'close',
      batteryLevel: 85,
      lastOperationTime: '2024-01-20 15:30:00',
      firmwareVersion: 'v3.2.0',
      macAddress: 'AA:BB:CC:DD:EE:FF',
      createTime: '2024-01-01 10:00:00',
      updateTime: '2024-01-20 15:30:00',
      roomId: 1,
      gatewayId: 1,
      status: 'online'
    },
    {
      id: 2,
      lockName: '8102房间门锁',
      lockId: 'LCK20240002',
      roomNumber: '8102',
      floor: 1,
      lockStatus: 'normal',
      doorStatus: 'close',
      batteryLevel: 92,
      lastOperationTime: '2024-01-20 14:15:00',
      firmwareVersion: 'v3.2.0',
      macAddress: 'AA:BB:CC:DD:EE:F1',
      createTime: '2024-01-01 10:00:00',
      updateTime: '2024-01-20 14:15:00',
      roomId: 2,
      gatewayId: 1,
      status: 'online'
    },
    {
      id: 3,
      lockName: '201房间门锁',
      lockId: 'LCK20240003',
      roomNumber: '201',
      floor: 2,
      lockStatus: 'fault',
      doorStatus: 'close',
      batteryLevel: 78,
      lastOperationTime: '2024-01-19 10:45:00',
      firmwareVersion: 'v3.2.0',
      macAddress: 'AA:BB:CC:DD:EE:F2',
      createTime: '2024-01-01 10:00:00',
      updateTime: '2024-01-19 10:45:00',
      roomId: 3,
      gatewayId: 2,
      status: 'fault'
    },
    {
      id: 4,
      lockName: '202房间门锁',
      lockId: 'LCK20240004',
      roomNumber: '202',
      floor: 2,
      lockStatus: 'normal',
      doorStatus: 'open',
      batteryLevel: 95,
      lastOperationTime: '2024-01-20 16:20:00',
      firmwareVersion: 'v3.2.0',
      macAddress: 'AA:BB:CC:DD:EE:F3',
      createTime: '2024-01-01 10:00:00',
      updateTime: '2024-01-20 16:20:00',
      roomId: 4,
      gatewayId: 2,
      status: 'online'
    },
    {
      id: 5,
      lockName: '301房间门锁',
      lockId: 'LCK20240005',
      roomNumber: '301',
      floor: 3,
      lockStatus: 'warning',
      doorStatus: 'close',
      batteryLevel: 15,
      lastOperationTime: '2024-01-20 09:30:00',
      firmwareVersion: 'v3.2.0',
      macAddress: 'AA:BB:CC:DD:EE:F4',
      createTime: '2024-01-01 10:00:00',
      updateTime: '2024-01-20 09:30:00',
      roomId: 5,
      gatewayId: 3,
      status: 'online'
    },
    {
      id: 6,
      lockName: '302房间门锁',
      lockId: 'LCK20240006',
      roomNumber: '302',
      floor: 3,
      lockStatus: 'normal',
      doorStatus: 'close',
      batteryLevel: 88,
      lastOperationTime: '2024-01-20 11:15:00',
      firmwareVersion: 'v3.2.0',
      macAddress: 'AA:BB:CC:DD:EE:F5',
      createTime: '2024-01-01 10:00:00',
      updateTime: '2024-01-20 11:15:00',
      roomId: 6,
      gatewayId: 3,
      status: 'online'
    },
    {
      id: 7,
      lockName: '401房间门锁',
      lockId: 'LCK20240007',
      roomNumber: '401',
      floor: 4,
      lockStatus: 'normal',
      doorStatus: 'close',
      batteryLevel: 90,
      lastOperationTime: '2024-01-20 13:45:00',
      firmwareVersion: 'v3.2.0',
      macAddress: 'AA:BB:CC:DD:EE:F6',
      createTime: '2024-01-01 10:00:00',
      updateTime: '2024-01-20 13:45:00',
      roomId: 7,
      gatewayId: 4,
      status: 'online'
    },
    {
      id: 8,
      lockName: '402房间门锁',
      lockId: 'LCK20240008',
      roomNumber: '402',
      floor: 4,
      lockStatus: 'normal',
      doorStatus: 'close',
      batteryLevel: 82,
      lastOperationTime: '2024-01-20 10:20:00',
      firmwareVersion: 'v3.2.0',
      macAddress: 'AA:BB:CC:DD:EE:F7',
      createTime: '2024-01-01 10:00:00',
      updateTime: '2024-01-20 10:20:00',
      roomId: 8,
      gatewayId: 4,
      status: 'online'
    }
  ]

  // 模拟操作记录数据
  const mockRecordData: LockOperationRecord[] = [
    {
      id: 1,
      lockId: 1,
      operationType: 'unlock',
      operator: 'admin',
      operationTime: '2024-01-20 15:30:00',
      result: 'success',
      remark: '远程开锁操作'
    },
    {
      id: 2,
      lockId: 1,
      operationType: 'lock',
      operator: 'admin',
      operationTime: '2024-01-20 15:35:00',
      result: 'success',
      remark: '远程关锁操作'
    },
    {
      id: 3,
      lockId: 2,
      operationType: 'unlock',
      operator: 'user1',
      operationTime: '2024-01-20 14:15:00',
      result: 'success',
      remark: '远程开锁操作'
    },
    {
      id: 4,
      lockId: 3,
      operationType: 'unlock',
      operator: 'admin',
      operationTime: '2024-01-19 10:45:00',
      result: 'fail',
      remark: '门锁故障，无法操作'
    },
    {
      id: 5,
      lockId: 4,
      operationType: 'unlock',
      operator: 'user2',
      operationTime: '2024-01-20 16:20:00',
      result: 'success',
      remark: '远程开锁操作'
    }
  ]

  // 计算属性 - 获取所有楼层
  const floors = computed(() => {
    const floorSet = new Set<number>()
    mockLockData.forEach((lock) => {
      if (lock.floor !== undefined) {
        floorSet.add(lock.floor)
      }
    })
    return Array.from(floorSet).sort((a, b) => a - b)
  })

  // 计算属性 - 过滤后的门锁列表
  const filteredLocks = computed(() => {
    return mockLockData.filter((lock) => {
      // 搜索关键词过滤
      const keywordMatch =
        searchKeyword.value === '' ||
        (lock.roomNumber && lock.roomNumber.includes(searchKeyword.value)) ||
        lock.lockId.includes(searchKeyword.value) ||
        lock.lockName.includes(searchKeyword.value)

      // 状态过滤
      const statusMatch = statusFilter.value === '' || lock.lockStatus === statusFilter.value

      // 门状态过滤
      const doorStatusMatch =
        doorStatusFilter.value === '' || lock.doorStatus === doorStatusFilter.value

      // 楼层过滤
      const floorMatch =
        floorFilter.value === '' ||
        (lock.floor !== undefined && lock.floor === parseInt(floorFilter.value))

      return keywordMatch && statusMatch && doorStatusMatch && floorMatch
    })
  })

  // 计算属性 - 统计信息
  const normalLocks = computed(() => {
    return mockLockData.filter((lock) => lock.lockStatus === 'normal').length
  })

  const faultLocks = computed(() => {
    return mockLockData.filter((lock) => lock.lockStatus === 'fault').length
  })

  const lowBatteryLocks = computed(() => {
    return mockLockData.filter((lock) => lock.batteryLevel < 20).length
  })

  const totalLocks = computed(() => {
    return mockLockData.length
  })

  // 获取门锁状态标签类型
  const getStatusType = (status: string) => {
    switch (status) {
      case 'normal':
        return 'success'
      case 'fault':
        return 'danger'
      case 'lowBattery':
        return 'warning'
      default:
        return 'info'
    }
  }

  // 获取门锁状态文本
  const getLockStatusText = (status: string) => {
    switch (status) {
      case 'normal':
        return '正常'
      case 'fault':
        return '故障'
      case 'lowBattery':
        return '低电量'
      default:
        return '未知'
    }
  }

  // 获取门状态标签类型
  const getDoorStatusType = (status: string) => {
    switch (status) {
      case 'open':
        return 'warning'
      case 'close':
        return 'success'
      default:
        return 'info'
    }
  }

  // 获取门状态文本
  const getDoorStatusText = (status: string) => {
    switch (status) {
      case 'open':
        return '开门'
      case 'close':
        return '关门'
      default:
        return '未知'
    }
  }

  // 获取操作类型标签类型
  const getOperationTypeTag = (operationType: string) => {
    switch (operationType) {
      case 'unlock':
        return 'primary'
      case 'lock':
        return 'success'
      case 'update':
        return 'info'
      case 'reset':
        return 'warning'
      default:
        return 'info'
    }
  }

  // 获取操作类型文本
  const getOperationTypeText = (operationType: string) => {
    switch (operationType) {
      case 'unlock':
        return '开锁'
      case 'lock':
        return '关锁'
      case 'update':
        return '更新'
      case 'reset':
        return '重置'
      default:
        return '未知'
    }
  }

  // 刷新状态
  const refreshStatus = async () => {
    loading.value = true
    try {
      // 模拟API调用
      await new Promise((resolve) => setTimeout(resolve, 1000))
      ElMessage.success('刷新成功')
    } catch {
      ElMessage.error('刷新失败，请重试')
    } finally {
      loading.value = false
    }
  }

  // 搜索
  const handleSearch = () => {
    currentPage.value = 1
  }

  // 重置
  const handleReset = () => {
    searchKeyword.value = ''
    statusFilter.value = ''
    doorStatusFilter.value = ''
    floorFilter.value = ''
    currentPage.value = 1
  }

  // 分页大小变化
  const handleSizeChange = (size: number) => {
    pageSize.value = size
    currentPage.value = 1
  }

  // 当前页变化
  const handleCurrentChange = (current: number) => {
    currentPage.value = current
  }

  // 查看详情
  const handleViewDetail = (lock: LockInfo) => {
    selectedLock.value = { ...lock }
    detailDialogVisible.value = true
  }

  // 开锁操作
  const handleUnlock = (lockId: number) => {
    const lock = mockLockData.find((item) => item.id === lockId)
    if (!lock) return

    if (lock.lockStatus === 'fault') {
      ElMessage.warning('门锁故障，无法执行开锁操作')
      return
    }

    unlockLockId.value = lockId
    unlockDialogVisible.value = true
  }

  // 确认开锁
  const confirmUnlock = async () => {
    if (!unlockLockId.value) return

    recordLoading.value = true
    try {
      // 模拟API调用
      await new Promise((resolve) => setTimeout(resolve, 1500))

      // 更新门锁状态
      const lock = mockLockData.find((item) => item.id === unlockLockId.value)
      if (lock) {
        lock.doorStatus = 'open'
        lock.lastOperationTime = new Date().toLocaleString('zh-CN')
      }

      // 添加操作记录
      const newRecord: LockOperationRecord = {
        id: mockRecordData.length + 1,
        lockId: unlockLockId.value,
        operationType: 'unlock',
        operator: 'admin',
        operationTime: new Date().toLocaleString('zh-CN'),
        result: 'success',
        remark: '远程开锁操作'
      }
      mockRecordData.unshift(newRecord)

      ElMessage.success('开锁成功')
      unlockDialogVisible.value = false
    } catch {
      ElMessage.error('开锁失败，请重试')
    } finally {
      recordLoading.value = false
    }
  }

  // 查看操作记录
  const handleRecord = (lockId: number) => {
    const lock = mockLockData.find((item) => item.id === lockId)
    if (!lock) return

    recordRoomNumber.value = lock.roomNumber || ''
    lockRecords.value = mockRecordData.filter((record) => record.lockId === lockId)
    recordDialogVisible.value = true
  }

  // 搜索操作记录
  const searchRecords = () => {
    recordCurrentPage.value = 1
  }

  // 重置操作记录搜索
  const resetRecordSearch = () => {
    recordSearchKeyword.value = ''
    recordDateRange.value = undefined
    recordCurrentPage.value = 1
  }

  // 操作记录分页大小变化
  const handleRecordSizeChange = (size: number) => {
    recordPageSize.value = size
    recordCurrentPage.value = 1
  }

  // 操作记录当前页变化
  const handleRecordCurrentChange = (current: number) => {
    recordCurrentPage.value = current
  }

  // 批量操作
  const handleBatchOperation = () => {
    ElMessage.info('批量操作功能待实现')
  }

  // 初始化
  onMounted(() => {
    // 模拟加载数据
    loading.value = true
    setTimeout(() => {
      loading.value = false
    }, 800)
  })
  
  // 组件激活时重新初始化数据（解决页面切换显示空白问题）
  onActivated(() => {
    // 模拟加载数据
    loading.value = true
    setTimeout(() => {
      loading.value = false
    }, 800)
  })
</script>

<style scoped>
  .lock-status-container {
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

  .summary-card-normal {
    border-left: 4px solid #67c23a;
  }

  .summary-card-fault {
    border-left: 4px solid #f56c6c;
  }

  .summary-card-low-battery {
    border-left: 4px solid #e6a23c;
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

  .lock-list {
    margin-bottom: 20px;
  }

  .pagination-container {
    display: flex;
    justify-content: flex-end;
    padding-top: 10px;
  }

  /* 详情对话框样式 */
  .lock-detail {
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

  /* 开锁对话框样式 */
  .unlock-dialog {
    padding: 10px 0;
  }

  .unlock-tip {
    margin-top: 10px;
    font-size: 14px;
    color: #f56c6c;
  }

  /* 操作记录对话框样式 */
  .record-dialog {
    padding: 10px 0;
  }

  .record-search {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-bottom: 20px;
  }

  .record-search-input {
    width: 300px;
  }

  .record-date-picker {
    width: 300px;
  }

  .record-pagination {
    display: flex;
    justify-content: flex-end;
    padding-top: 10px;
  }
</style>
