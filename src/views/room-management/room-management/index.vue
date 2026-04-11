<template>
  <div class="room-management-container">
    <div class="room-management-header">
      <h1>房间管理</h1>
      <el-button type="primary" @click="showAddRoomDialog">新增房间</el-button>
    </div>

    <div class="room-management-content">
      <!-- 搜索和筛选区域 -->
      <div class="search-filter-section">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索房间号"
          prefix-icon="Search"
          class="search-input"
          @keyup.enter="searchRooms"
        />
        <el-select
          v-model="statusFilter"
          placeholder="选择房间状态"
          class="status-select"
          @change="searchRooms"
        >
          <el-option label="全部" value="" />
          <el-option label="空闲" value="free" />
          <el-option label="已入住" value="occupied" />
          <el-option label="待清洁" value="dirty" />
          <el-option label="维修中" value="maintenance" />
        </el-select>
        <el-select
          v-model="typeFilter"
          placeholder="选择房间类型"
          class="type-select"
          @change="searchRooms"
        >
          <el-option label="全部" value="" />
          <el-option label="标准间" value="标准间" />
          <el-option label="豪华间" value="豪华间" />
          <el-option label="套房" value="套房" />
        </el-select>
        <el-button @click="resetFilters">重置筛选</el-button>
        <!-- 重置筛选按钮 -->
      </div>

      <!-- 房间列表 -->
      <el-table v-loading="loading" :data="filteredRooms" style="width: 100%" border fit>
        <el-table-column prop="roomNumber" label="房间号" width="100" />
        <el-table-column prop="roomType" label="房间类型" width="100" />
        <el-table-column prop="status" label="房间状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusTagType(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="checkInDate" label="入住日期" width="150" />
        <el-table-column prop="checkOutDate" label="预计退房日期" width="150" />
        <el-table-column prop="price" label="价格(元/晚)" width="120" />
        <el-table-column label="操作" prop="operation">
          <template #default="scope">
            <div class="action-buttons">
              <el-button type="primary" size="small" @click="showEditRoomDialog(scope.row)">
                编辑
              </el-button>
              <el-button
                type="danger"
                size="small"
                @click="deleteRoom(scope.row)"
                :disabled="scope.row.status === 'occupied'"
              >
                删除
              </el-button>
              <el-button size="small" @click="changeRoomStatus(scope.row)"> 状态 </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-section">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="filteredRooms.length"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>

    <!-- 添加/编辑房间对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form ref="roomFormRef" :model="currentRoom" :rules="roomRules" label-width="120px">
        <el-form-item label="房间号" prop="roomNumber">
          <el-input v-model="currentRoom.roomNumber" placeholder="请输入完整房间号，如8101" />
        </el-form-item>
        <el-form-item label="房间类型" prop="roomType">
          <el-select v-model="currentRoom.roomType" placeholder="请选择房间类型">
            <el-option label="标准间" value="标准间" />
            <el-option label="豪华间" value="豪华间" />
            <el-option label="套房" value="套房" />
          </el-select>
        </el-form-item>
        <el-form-item label="房间状态" prop="status">
          <el-select v-model="currentRoom.status" placeholder="请选择房间状态">
            <el-option label="空闲" value="free" />
            <el-option label="已入住" value="occupied" />
            <el-option label="待清洁" value="dirty" />
            <el-option label="维修中" value="maintenance" />
          </el-select>
        </el-form-item>

        <el-form-item v-if="currentRoom.status === 'occupied'" label="入住日期" prop="checkInDate">
          <el-date-picker
            v-model="currentRoom.checkInTime"
            type="date"
            placeholder="选择入住日期"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item
          v-if="currentRoom.status === 'occupied'"
          label="预计退房日期"
          prop="checkOutDate"
        >
          <el-date-picker
            v-model="currentRoom.checkOutTime"
            type="date"
            placeholder="选择预计退房日期"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="价格(元/晚)" prop="price">
          <el-input v-model.number="currentRoom.price" type="number" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveRoom">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed, reactive, onMounted, watch } from 'vue'
  import { useRoute } from 'vue-router'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { RoomService } from '../../../api/roomapi'
  import { eventBus } from '@/utils/eventbus' // 导入事件总线
  import request from '@/utils/http'

  import { RoomInfo, CreateRoomParams, RoomStatus } from '../../../types/room'

  // 表单规则类型定义
  interface FormRules {
    [key: string]: Array<{
      required?: boolean
      message: string
      trigger: string
      pattern?: RegExp
      type?:
        | 'number'
        | 'string'
        | 'boolean'
        | 'method'
        | 'regexp'
        | 'integer'
        | 'float'
        | 'array'
        | 'object'
        | 'enum'
        | 'date'
        | 'url'
        | 'hex'
        | 'email'
      min?: number
    }>
  }

  const loading = ref(false)
  const searchKeyword = ref('')
  const statusFilter = ref('')
  const typeFilter = ref('')
  const currentPage = ref(1)
  const pageSize = ref(10)

  // 房间列表数据 - 不使用具体类型避免冲突
  const roomList = ref<any[]>([])
  const route = useRoute()

  // 对话框相关
  const dialogVisible = ref(false)
  const dialogType = ref<'add' | 'edit'>('add')
  const dialogTitle = ref('新增房间')
  const roomFormRef = ref()

  // 不使用RoomInfo类型，直接定义需要的属性
  const currentRoom = reactive({
    id: 0,
    roomNumber: '',
    roomType: '',
    status: 'free', // 默认空闲
    floor: 8, // 默认8楼
    price: 0,
    checkInTime: '',
    checkOutTime: ''
  })

  // 表单验证规则
  const roomRules: FormRules = {
    roomNumber: [
      { required: true, message: '请输入房间号', trigger: 'blur' },
      { pattern: /^8[0-9]+$/, message: '房间号必须以8开头且只能包含数字', trigger: 'blur' }
    ],
    roomType: [{ required: true, message: '请选择房间类型', trigger: 'change' }],
    status: [{ required: true, message: '请选择房间状态', trigger: 'change' }],

    checkInDate: [{ required: true, message: '请选择入住日期', trigger: 'change' }],
    checkOutDate: [{ required: true, message: '请选择预计退房日期', trigger: 'change' }],
    price: [
      { required: true, message: '请输入价格', trigger: 'blur' },
      { type: 'number', min: 0, message: '价格必须大于0', trigger: 'blur' }
    ]
  }

  // 初始化房间数据
  const initRoomData = async () => {
    loading.value = true
    try {
      // 调用房间列表API
      const response = await RoomService.getRoomList({
        current: currentPage.value,
        size: pageSize.value
      })
      
      console.log('房间列表API响应:', response)
      
      // 处理响应数据
      if (response && typeof response === 'object') {
        // 适配后端可能返回的不同格式
        if (Array.isArray(response)) {
          roomList.value = response
        } else if ((response as any).records) {
          roomList.value = (response as any).records
        } else if ((response as any).data) {
          // 处理{code: 200, message: "获取房间列表成功", data: Object}格式
          if (Array.isArray((response as any).data)) {
            roomList.value = (response as any).data
          } else if ((response as any).data?.records) {
            roomList.value = (response as any).data.records
          } else {
            // 如果data不是数组但有records属性，尝试使用records
            roomList.value = []
          }
        } else {
          // 默认设为空数组
          roomList.value = []
        }
      } else {
        roomList.value = []
      }
    } catch (error: any) {
      console.error('获取房间列表失败:', error)
      console.log('错误详情:', error.response)
      roomList.value = []
      ElMessage.error('获取房间数据失败，请稍后重试')
    } finally {
      loading.value = false
    }
  }

  // 过滤后的房间列表
  const filteredRooms = computed(() => {
    // 确保result始终是数组
    let result = Array.isArray(roomList.value) ? roomList.value : []

    // 关键词搜索
    if (searchKeyword.value) {
      const keyword = searchKeyword.value.toLowerCase()
      result = result.filter((room) => room && room.roomNumber && room.roomNumber.toLowerCase().includes(keyword))
    }

    // 状态筛选
    if (statusFilter.value) {
      // 直接使用状态枚举值筛选
      result = result.filter((room) => room && room.status === statusFilter.value)
    }

    // 类型筛选
    if (typeFilter.value) {
      result = result.filter((room) => room && room.roomType === typeFilter.value)
    }

    // 分页处理
    const start = (currentPage.value - 1) * pageSize.value
    const end = start + pageSize.value
    return result.slice(start, end)
  })

  // 将RoomStatus转换为API需要的字符串值
  const convertStatusToApiValue = (status: RoomStatus): '1' | '2' | '3' | '4' => {
    switch (status) {
      case 'free':
      case 'booked':
        return '1'
      case 'occupied':
      case 'doNotDisturb':
        return '2'
      case 'maintenance':
        return '3'
      case 'cleaning':
        return '4'
      default:
        return '1'
    }
  }

  // 获取状态文本
  const getStatusText = (status: RoomStatus) => {
    const statusMap: Record<RoomStatus, string> = {
      free: '空闲',
      occupied: '已入住',
      maintenance: '维修中',
      cleaning: '打扫中',
      doNotDisturb: '请勿打扰',
      booked: '已预订'
    }
    return statusMap[status] || '未知'
  }

  // 获取状态标签类型
  const getStatusTagType = (status: RoomStatus) => {
    const tagTypeMap: Record<RoomStatus, 'primary' | 'success' | 'warning' | 'danger' | 'info'> = {
      free: 'success',
      occupied: 'warning',
      maintenance: 'danger',
      cleaning: 'info',
      doNotDisturb: 'warning',
      booked: 'primary'
    }
    return tagTypeMap[status] || 'info'
  }

  // 搜索房间
  const searchRooms = () => {
    currentPage.value = 1
    initRoomData()
  }

  // 重置筛选条件
  const resetFilters = () => {
    searchKeyword.value = ''
    statusFilter.value = ''
    typeFilter.value = ''
    currentPage.value = 1
    initRoomData()
  }

  // 显示添加房间对话框
  const showAddRoomDialog = () => {
    dialogType.value = 'add'
    dialogTitle.value = '新增房间'
    // 重置当前房间数据
    Object.assign(currentRoom, {
      id: '',
      number: '',
      type: '',
      status: 'free',
      checkInDate: '',
      checkOutDate: '',
      price: 0
    })
    dialogVisible.value = true
  }

  // 显示编辑房间对话框
  const showEditRoomDialog = (room: RoomInfo) => {
    dialogType.value = 'edit'
    dialogTitle.value = '编辑房间'
    Object.assign(currentRoom, { ...room })
    dialogVisible.value = true
  }

  // 保存房间信息
  const saveRoom = async () => {
    try {
      // 表单验证
      const isValid = await roomFormRef.value?.validate()
      if (!isValid) return

      loading.value = true

      // 构建请求参数，转换状态值以符合API要求
      const roomParams = {
        roomNumber: currentRoom.roomNumber || '',
        roomType: currentRoom.roomType || '',
        floor: currentRoom.floor || 8,
        price: currentRoom.price || 0,
        status: convertStatusToApiValue(currentRoom.status as RoomStatus),
        remark: ''
      }

      // 调用真实API保存数据
      if (dialogType.value === 'edit' && currentRoom.id) {
        // 编辑房间
        await RoomService.updateRoom({
          id: currentRoom.id,
          ...roomParams
        })
      } else {
        // 添加房间
        await RoomService.createRoom(roomParams)
      }

      // 关闭对话框
      dialogVisible.value = false

      // 重新加载房间列表
      initRoomData()

      // 显示成功消息
      ElMessage.success(dialogType.value === 'edit' ? '房间更新成功' : '房间添加成功')
    } catch (error: any) {
      // 显示错误消息
      const errorMessage = error instanceof Error ? error.message : '未知错误'
      ElMessage.error(`保存房间失败: ${errorMessage}`)
      console.error('保存房间失败:', error)
    } finally {
      loading.value = false
    }
  }

  // 删除房间
  const deleteRoom = async (room: RoomInfo) => {
    ElMessageBox.confirm(`确定要删除房间 ${room.roomNumber} 吗？`, '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
      .then(async () => {
        loading.value = true
        try {
          // 调用真实API删除房间
          await request.del<boolean>({
            url: `/api/room/${room.id}`
          })
          
          // 重新加载房间列表，确保数据一致性
          await initRoomData()
          
          ElMessage.success('房间删除成功')
          // 发送房间数据更新事件
          eventBus.emit('roomDataUpdated')
        } catch (error: any) {
          console.error('删除房间失败:', error)
          // 添加更详细的错误信息
          const errorMessage = error instanceof Error ? error.message : '未知错误'
          ElMessage.error(`删除房间失败: ${errorMessage}`)
        } finally {
          loading.value = false
        }
      })
      .catch(() => {
        ElMessage.info('已取消删除')
      })
  }

  // 更改房间状态
  const changeRoomStatus = (room: RoomInfo) => {
    // 弹出状态选择对话框
    ElMessageBox.confirm(
      `<div>
        <p>请选择新的房间状态</p>
        <div style="margin-top: 10px;">
          <el-select v-model="tempStatus" placeholder="选择状态" style="width: 100%;">
            <el-option label="空闲" value="free" />
            <el-option label="已入住" value="occupied" />
            <el-option label="待清洁" value="dirty" />
            <el-option label="维修中" value="maintenance" />
          </el-select>
        </div>
      </div>`,
      `更改房间 ${room.roomNumber} 状态`,
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info',
        dangerouslyUseHTMLString: true,
        beforeClose: async (action, instance, done) => {
          if (action === 'confirm' && tempStatus.value) {
            loading.value = true
            try {
              // 调用真实API更改房间状态
              await RoomService.changeRoomStatus({
                id: room.id,
                status: convertStatusToApiValue(tempStatus.value as RoomStatus)
              })
              
              // 重新加载房间列表，确保数据一致性
              await initRoomData()
              ElMessage.success('房间状态更新成功')
              // 发送房间数据更新事件
              eventBus.emit('roomDataUpdated')
            } catch (error: any) {
              console.error('更新房间状态失败:', error)
              // 添加更详细的错误信息
              const errorMessage = error instanceof Error ? error.message : '未知错误'
              ElMessage.error(`更新房间状态失败: ${errorMessage}`)
            } finally {
              loading.value = false
              // 重置临时状态
              tempStatus.value = ''
              done()
            }
          } else {
            // 重置临时状态
            tempStatus.value = ''
            done()
          }
        }
      }
    )
  }

  // 临时保存状态选择的值
  const tempStatus = ref<RoomStatus | ''>('')

  // 分页相关方法
  const handleSizeChange = (size: number) => {
    pageSize.value = size
    currentPage.value = 1
  }

  const handleCurrentChange = (current: number) => {
    currentPage.value = current
  }

  // 组件挂载时初始化数据
  onMounted(() => {
    initRoomData()
  })

  // 监听路由变化，重新加载数据
  watch(() => route.fullPath, () => {
    initRoomData()
  })
</script>

<style lang="scss" scoped>
  .room-management-container {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    padding: 20px;
    overflow-y: auto;
  }

  .room-management-content {
    display: flex;
    flex: 1;
    flex-direction: column;
    width: 100%;
  }

  .room-management-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 10px;
    margin-bottom: 20px;
    border-bottom: 1px solid #e0e0e0;
  }

  .el-table {
    width: 100%;
    table-layout: fixed;
  }

  .room-management-header h1 {
    margin: 0;
    font-size: 24px;
    font-weight: 500;
  }

  .search-filter-section {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    margin-bottom: 20px;
  }

  .search-input {
    width: 300px;
  }

  .status-select,
  .type-select {
    width: 150px;
  }

  .pagination-section {
    display: flex;
    justify-content: flex-end;
    margin-top: 20px;
  }

  // 操作按钮容器样式
  .action-buttons {
    display: flex;
    gap: 8px;
    width: 100%;
  }

  // 响应式设计
  @media (width <= 768px) {
    .search-filter-section {
      flex-direction: column;
    }

    .search-input,
    .status-select,
    .type-select {
      width: 100%;
    }

    .action-buttons {
      flex-direction: column;
    }
  }
</style>
