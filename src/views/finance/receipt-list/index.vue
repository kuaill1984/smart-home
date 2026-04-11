<template>
  <div class="receipt-list-container">
    <div class="page-header">
      <h2>收款清单</h2>
      <div class="header-actions">
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>
          新增收款
        </el-button>
        <el-button @click="handleExport">
          <el-icon><Download /></el-icon>
          导出收款清单
        </el-button>
      </div>
    </div>

    <!-- 搜索区域 -->
    <div class="search-form">
      <el-form :inline="true" :model="searchForm" size="small">
        <el-form-item label="收款单号">
          <el-input
            v-model="searchForm.receiptNo"
            placeholder="请输入收款单号"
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
        <el-form-item label="收款日期">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 300px"
          />
        </el-form-item>
        <el-form-item label="收款方式">
          <el-select
            v-model="searchForm.paymentMethod"
            placeholder="请选择收款方式"
            clearable
            style="width: 120px"
          >
            <el-option label="现金" value="cash" />
            <el-option label="银行转账" value="bank" />
            <el-option label="线上支付" value="online" />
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
        :data="receiptList.records"
        style="width: 100%"
        border
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="receiptNo" label="收款单号" />
        <el-table-column prop="customerName" label="客户名称" />
        <el-table-column prop="amount" label="收款金额" width="120" align="right">
          <template #default="scope">¥{{ scope.row.amount.toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="receiptTime" label="收款日期" width="180" />
        <el-table-column prop="paymentMethod" label="收款方式" width="120">
          <template #default="scope">
            {{ getPaymentMethodText(scope.row.paymentMethod) }}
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
        :total="receiptList.total"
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
import { queryReceiptList } from '@/api/receiptApi'

// 加载状态
const loading = ref(false)

// 定义搜索表单类型
interface SearchForm {
  receiptNo: string
  customerName: string
  paymentMethod: string
  dateRange: any[]
}

// 定义收款项目类型
interface ReceiptItem {
  id: number
  receiptNo: string
  customerName: string
  amount: number
  date: string
  paymentMethod: string
  remark: string
}

// 搜索表单
const searchForm = reactive<SearchForm>({
  receiptNo: '',
  customerName: '',
  paymentMethod: '',
  dateRange: []
})

// 分页信息
const pagination = reactive({
  current: 1,
  size: 10
})

// 收款列表数据
const receiptList = reactive({
  records: [] as ReceiptItem[],
  total: 0
})

// 选中的行
const selectedRows = ref<any[]>([])

// 初始化
onMounted(() => {
  getReceiptList()
})

// 获取收款列表
const getReceiptList = async () => {
  loading.value = true
  try {
    const params = {
      pageNum: pagination.current,
      pageSize: pagination.size,
      ...searchForm
    }
    const res = await queryReceiptList(params)
    receiptList.records = res.data || []
    receiptList.total = res.total || 0
  } catch (error) {
    ElMessage.error('获取收款列表失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.current = 1
  getReceiptList()
}

// 重置
const handleReset = () => {
  Object.keys(searchForm).forEach(key => {
    const typedKey = key as keyof SearchForm
    if (typedKey === 'dateRange') {
      (searchForm[typedKey] as any[]) = []
    } else {
      (searchForm[typedKey] as string) = ''
    }
  })
  pagination.current = 1
  getReceiptList()
}

// 分页大小变化
const handleSizeChange = (size: number) => {
  pagination.size = size
  getReceiptList()
}

// 当前页变化
const handleCurrentChange = (current: number) => {
  pagination.current = current
  getReceiptList()
}

// 选择变化
const handleSelectionChange = (rows: any[]) => {
  selectedRows.value = rows
}

// 获取收款方式文本
const getPaymentMethodText = (method: string) => {
  switch (method) {
    case 'cash': return '现金'
    case 'bank': return '银行转账'
    case 'online': return '线上支付'
    default: return '其他'
  }
}

// 新增收款
const handleAdd = () => {
  // 跳转到新增页面或打开新增对话框
  ElMessage.success('新增收款功能待实现')
}

// 查看收款详情
const handleView = (row: any) => {
  // 跳转到详情页面
  ElMessage.success(`查看收款详情：${row.id}`)
}

// 删除收款
const handleDelete = async (id: number) => {
  // 确认删除
  // 调用删除接口
  ElMessage.success(`删除收款：${id}`)
}

// 导出
const handleExport = () => {
  // 调用导出接口
  ElMessage.success('导出收款清单功能待实现')
}
</script>

<style scoped>
.receipt-list-container {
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