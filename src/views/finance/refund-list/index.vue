<template>
  <div class="refund-list-container">
    <div class="page-header">
      <h2>退款清单</h2>
      <div class="header-actions">
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>
          新增退款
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
        <el-form-item label="退款单号">
          <el-input
            v-model="searchForm.refundNo"
            placeholder="请输入退款单号"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="客户名称">
          <el-input
            v-model="searchForm.customerName"
            placeholder="请输入客户名称"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="退款日期">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 300px"
          />
        </el-form-item>
        <el-form-item label="退款状态">
          <el-select
            v-model="searchForm.status"
            placeholder="请选择退款状态"
            clearable
            style="width: 120px"
          >
            <el-option label="待审核" value="0" />
            <el-option label="已完成" value="1" />
            <el-option label="已拒绝" value="2" />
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
        :data="refundList.records"
        style="width: 100%"
        border
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="refundNo" label="退款单号" />
        <el-table-column prop="originalOrderNo" label="原订单号" />
        <el-table-column prop="customerName" label="客户名称" />
        <el-table-column prop="amount" label="退款金额" width="120" align="right">
          <template #default="scope">¥{{ scope.row.amount.toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="date" label="退款日期" width="180" />
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getStatusTagType(scope.row.status)">
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="reason" label="退款原因" width="200" />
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
        :total="refundList.total"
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
import { queryRefundList } from '@/api/refundApi'

// 加载状态
const loading = ref(false)

// 定义搜索表单类型
interface SearchForm {
  refundNo: string
  customerName: string
  status: string
  dateRange: any[]
}

// 定义退款项类型
interface RefundItem {
  id: number
  refundNo: string
  customerName: string
  amount: number
  date: string
  status: string
  reason: string
}

// 搜索表单
const searchForm = reactive<SearchForm>({
  refundNo: '',
  customerName: '',
  status: '',
  dateRange: []
})

// 分页信息
const pagination = reactive({
  current: 1,
  size: 10
})

// 退款列表数据
const refundList = reactive<{
  records: RefundItem[]
  total: number
}>({
  records: [],
  total: 0
})

// 选中的行
const selectedRows = ref<any[]>([])

// 初始化
onMounted(() => {
  getRefundList()
})

// 获取退款列表
const getRefundList = async () => {
  loading.value = true
  try {
    const params = {
      pageNum: pagination.current,
      pageSize: pagination.size,
      ...searchForm
    }
    const res = await queryRefundList(params)
    refundList.records = res.data || []
    refundList.total = res.total || 0
  } catch (error) {
    ElMessage.error('获取退款列表失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.current = 1
  getRefundList()
}

// 重置
const handleReset = () => {
  // 明确重置每个字段，避免类型推断问题
  searchForm.refundNo = ''
  searchForm.customerName = ''
  searchForm.status = ''
  searchForm.dateRange = []
  pagination.current = 1
  getRefundList()
}

// 分页大小变化
const handleSizeChange = (size: number) => {
  pagination.size = size
  getRefundList()
}

// 当前页变化
const handleCurrentChange = (current: number) => {
  pagination.current = current
  getRefundList()
}

// 选择变化
const handleSelectionChange = (rows: any[]) => {
  selectedRows.value = rows
}

// 获取状态标签类型
const getStatusTagType = (status: string) => {
  switch (status) {
    case '待处理':
    case '进行中':
      return 'warning'
    case '已完成':
      return 'success'
    case '已拒绝':
      return 'danger'
    default:
      return 'info'
  }
}

// 新增退款
const handleAdd = () => {
  // 跳转到新增页面或打开新增对话框
  ElMessage.success('新增退款功能待实现')
}

// 查看退款详情
const handleView = (row: any) => {
  // 跳转到详情页面
  ElMessage.success(`查看退款详情：${row.id}`)
}

// 删除退款
const handleDelete = async (id: number) => {
  // 确认删除
  // 调用删除接口
  ElMessage.success(`删除退款：${id}`)
}

// 导出
const handleExport = () => {
  // 调用导出接口
  ElMessage.success('导出退款清单功能待实现')
}
</script>

<style scoped>
.refund-list-container {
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