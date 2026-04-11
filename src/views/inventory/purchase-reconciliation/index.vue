<template>
  <div class="purchase-reconciliation-container">
    <div class="page-header">
      <h2>采购对账</h2>
      <div class="header-actions">
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>
          新增对账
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
        <el-form-item label="对账周期">
          <el-date-picker
            v-model="searchForm.reconciliationPeriod"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 300px"
          />
        </el-form-item>
        <el-form-item label="供应商名称">
          <el-input
            v-model="searchForm.supplierName"
            placeholder="请输入供应商名称"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 数据表格 -->
    <div class="table-container">
      <el-table
        v-loading="loading"
        :data="tableData"
        style="width: 100%"
      >
        <el-table-column prop="id" label="对账ID" width="120" />
        <el-table-column prop="supplierName" label="供应商名称" />
        <el-table-column prop="reconciliationPeriod" label="对账周期" />
        <el-table-column prop="totalAmount" label="总金额" width="120" align="right" />
        <el-table-column prop="paidAmount" label="已支付金额" width="120" align="right" />
        <el-table-column prop="unpaidAmount" label="未支付金额" width="120" align="right" />
        <el-table-column prop="status" label="对账状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusTagType(scope.row.status)">{{ scope.row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="scope">
            <el-button link type="primary" size="small" @click="handleView(scope.row)">查看</el-button>
            <el-button link type="primary" size="small" @click="handleEdit(scope.row)">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 分页 -->
    <div class="pagination-container">
      <el-pagination
        v-model:current-page="pagination.currentPage"
        v-model:page-size="pagination.pageSize"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="pagination.total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import type { ElTableColumn, ElTable } from 'element-plus'

// 模拟数据接口
import { getPurchaseReconciliationList, addPurchaseReconciliation, updatePurchaseReconciliation } from '@/api/inventory/purchaseApi'

// 定义搜索表单
const searchForm = reactive({
  reconciliationPeriod: [],
  supplierName: ''
})

// 定义表格数据
const tableData = ref<any[]>([])
const loading = ref(false)

// 定义分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 获取采购对账列表
const getList = async () => {
  loading.value = true
  try {
    const params = {
      ...searchForm,
      pageNum: pagination.currentPage,
      pageSize: pagination.pageSize
    }
    const res = await getPurchaseReconciliationList(params)
    tableData.value = res.data || []
    pagination.total = res.total || 0
  } catch (error) {
    ElMessage.error('获取采购对账列表失败')
  } finally {
    loading.value = false
  }
}

// 处理搜索
const handleSearch = () => {
  pagination.currentPage = 1
  getList()
}

// 处理重置
const handleReset = () => {
  Object.keys(searchForm).forEach(key => {
    searchForm[key as keyof typeof searchForm] = '' as any
  })
  pagination.currentPage = 1
  getList()
}

// 处理新增
const handleAdd = () => {
  // 实现新增逻辑
  ElMessage.info('新增采购对账')
}

// 处理编辑
const handleEdit = (row: any) => {
  // 实现编辑逻辑
  ElMessage.info(`编辑采购对账 ${row.id}`)
}

// 处理查看
const handleView = (row: any) => {
  // 实现查看逻辑
  ElMessage.info(`查看采购对账 ${row.id}`)
}

// 处理导出
const handleExport = () => {
  // 实现导出逻辑
  ElMessage.info('导出采购对账数据')
}

// 处理分页大小变化
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  getList()
}

// 处理分页页码变化
const handleCurrentChange = (current: number) => {
  pagination.currentPage = current
  getList()
}

// 获取状态标签类型
type TagType = 'success' | 'primary' | 'warning' | 'info' | 'danger';
const getStatusTagType = (status: string): TagType => {
  const statusMap: Record<string, TagType> = {
    '未对账': 'warning',
    '已对账': 'success',
    '已完成': 'primary'
  }
  return statusMap[status] || 'info'
}

// 初始加载数据
onMounted(() => {
  getList()
})
</script>

<style lang="scss" scoped>
.purchase-reconciliation-container {
  padding: 20px;
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    h2 {
      margin: 0;
      font-size: 20px;
      font-weight: 500;
    }
    .header-actions {
      display: flex;
      gap: 10px;
    }
  }
  .search-form {
    margin-bottom: 20px;
    padding: 15px;
    background-color: #f5f7fa;
    border-radius: 4px;
  }
  .table-container {
    margin-bottom: 20px;
  }
  .pagination-container {
    display: flex;
    justify-content: flex-end;
    padding: 10px 0;
  }
}
</style>