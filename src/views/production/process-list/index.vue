<template>
  <div class="process-list-container">
    <div class="page-header">
      <h2>工序清单</h2>
      <div class="header-actions">
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>
          新增工序
        </el-button>
        <el-button @click="handleExport">
          <el-icon><Download /></el-icon>
          导出
        </el-button>
      </div>
    </div>

    <!-- 搜索区域 -->
    <div class="search-form">
      <el-form :inline="true" :model="searchForm" size="small">
        <el-form-item label="工序编号">
          <el-input
            v-model="searchForm.processNo"
            placeholder="请输入工序编号"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="所属生产单">
          <el-input
            v-model="searchForm.productionNo"
            placeholder="请输入所属生产单号"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="工序名称">
          <el-input
            v-model="searchForm.processName"
            placeholder="请输入工序名称"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="工序状态">
          <el-select
            v-model="searchForm.status"
            placeholder="请选择工序状态"
            clearable
            style="width: 120px"
          >
            <el-option label="待开始" value="0" />
            <el-option label="进行中" value="1" />
            <el-option label="已完成" value="2" />
            <el-option label="已暂停" value="3" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 数据表格 -->
    <div class="table-container">
      <el-table
        v-loading="loading"
        :data="processList.records"
        style="width: 100%"
        border
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="processNo" label="工序编号" />
        <el-table-column prop="productionNo" label="所属生产单号" />
        <el-table-column prop="processName" label="工序名称" />
        <el-table-column prop="manager" label="负责人" width="120" />
        <el-table-column prop="startTime" label="开始时间" width="180" />
        <el-table-column prop="endTime" label="结束时间" width="180" />
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getStatusTagType(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="scope">
            <el-button link type="primary" size="small" @click="handleView(scope.row)"
              >查看</el-button
            >
            <el-button link type="danger" size="small" @click="handleDelete(scope.row.id)"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 分页 -->
    <div class="pagination-container">
      <el-pagination
        v-model:current-page="pagination.current"
        v-model:page-size="pagination.size"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="processList.total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus, Download } from '@element-plus/icons-vue'
import { useCommon } from '@/composables/useCommon'
import { queryProcessList } from '@/api/processApi'

// 加载状态
const loading = ref(false)

// 定义搜索表单类型
interface SearchForm {
  processNo: string
  productionNo: string
  processName: string
  status: string
  dateRange: any[]
}

// 定义工序项类型
interface ProcessItem {
  id: number
  processNo: string
  productionNo: string
  processName: string
  personInCharge: string
  time: string
  status: string
  remark: string
}

// 搜索表单
const searchForm = reactive<SearchForm>({
  processNo: '',
  productionNo: '',
  processName: '',
  status: '',
  dateRange: []
})

// 分页信息
const pagination = reactive({
  current: 1,
  size: 10
})

// 工序列表数据
const processList = reactive<{
  records: ProcessItem[]
  total: number
}>({
  records: [],
  total: 0
})

// 选中的行
const selectedRows = ref<any[]>([])

// 初始化
onMounted(() => {
  getProcessList()
})

// 获取工序列表
const getProcessList = async () => {
  loading.value = true
  try {
    const params = {
      pageNum: pagination.current,
      pageSize: pagination.size,
      ...searchForm
    }
    const res = await queryProcessList(params)
    processList.records = res.data || []
    processList.total = res.total || 0
  } catch (error) {
    ElMessage.error('获取工序列表失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.current = 1
  getProcessList()
}

// 重置
const handleReset = () => {
  // 明确重置每个字段，避免类型推断问题
  searchForm.processNo = ''
  searchForm.productionNo = ''
  searchForm.processName = ''
  searchForm.status = ''
  searchForm.dateRange = []
  pagination.current = 1
  getProcessList()
}

// 分页大小变化
const handleSizeChange = (size: number) => {
  pagination.size = size
  getProcessList()
}

// 当前页变化
const handleCurrentChange = (current: number) => {
  pagination.current = current
  getProcessList()
}

// 选择变化
const handleSelectionChange = (rows: any[]) => {
  selectedRows.value = rows
}

// 获取状态文本
const getStatusText = (status: number) => {
  switch (status) {
    case 0: return '待开始'
    case 1: return '进行中'
    case 2: return '已完成'
    case 3: return '已暂停'
    default: return '未知'
  }
}

// 获取状态标签类型
const getStatusTagType = (status: string | number) => {
  const statusNum = typeof status === 'string' ? parseInt(status) : status;
  switch (statusNum) {
    case 0: return 'primary'
    case 1: return 'warning'
    case 2: return 'success'
    case 3: return 'danger'
    default: return 'info'
  }
}

// 新增工序
const handleAdd = () => {
  // 跳转到新增页面或打开新增对话框
  ElMessage.success('新增工序功能待实现')
}

// 查看工序详情
const handleView = (row: any) => {
  // 跳转到详情页面
  ElMessage.success(`查看工序详情：${row.id}`)
}

// 删除工序
const handleDelete = async (id: number) => {
  // 确认删除
  // 调用删除接口
  ElMessage.success(`删除工序：${id}`)
}

// 导出
const handleExport = () => {
  // 调用导出接口
  ElMessage.success('导出工序清单功能待实现')
}
</script>

<style scoped>
.process-list-container {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.search-form {
  background: #fff;
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.table-container {
  background: #fff;
  padding: 16px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
  padding: 16px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}
</style>