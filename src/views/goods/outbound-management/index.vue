<template>
  <div class="outbound-management-container">
    <div class="page-header">
      <h2>出库管理</h2>
      <div class="header-actions">
        <el-button type="primary" @click="handleAddOutbound">
          <el-icon><Plus /></el-icon>
          新增出库
        </el-button>
        <el-button @click="handleBatchDelete">
          <el-icon><Delete /></el-icon>
          批量删除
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
        <el-form-item label="出库单号">
          <el-input
            v-model="searchForm.orderNo"
            placeholder="请输入出库单号"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="材料名称">
          <el-input
            v-model="searchForm.materialName"
            placeholder="请输入材料名称"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="出库类型">
          <el-select
            v-model="searchForm.outboundType"
            placeholder="请选择出库类型"
            clearable
            style="width: 200px"
          >
            <el-option label="生产领用" value="1" />
            <el-option label="销售出库" value="2" />
            <el-option label="调拨出库" value="3" />
            <el-option label="其他出库" value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="出库日期">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 300px"
          />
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
        :data="outboundList.records"
        style="width: 100%"
        border
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="orderNo" label="出库单号" width="180" />
        <el-table-column prop="materialName" label="材料名称" />
        <el-table-column prop="specification" label="规格型号" />
        <el-table-column prop="unit" label="单位" width="80" align="center" />
        <el-table-column prop="outboundQuantity" label="出库数量" width="100" align="right" />
        <el-table-column prop="outboundType" label="出库类型" width="100" align="center">
          <template #default="scope">
            <el-tag v-if="scope.row.outboundType === '1'">生产领用</el-tag>
            <el-tag v-else-if="scope.row.outboundType === '2'" type="primary">销售出库</el-tag>
            <el-tag v-else-if="scope.row.outboundType === '3'" type="info">调拨出库</el-tag>
            <el-tag v-else type="warning">其他出库</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="operator" label="操作人" width="120" />
        <el-table-column prop="outboundDate" label="出库日期" width="180" />
        <el-table-column prop="remark" label="备注" />
        <el-table-column label="操作" width="150" fixed="right">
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

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.size"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="outboundList.total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>

    <!-- 新增/编辑出库弹窗 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="800px">
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-form-item label="出库单号" prop="orderNo">
          <el-input
            v-model="formData.orderNo"
            placeholder="系统自动生成"
            :disabled="!!formData.id"
          />
        </el-form-item>
        <el-form-item label="材料名称" prop="materialId">
          <el-select
            v-model="formData.materialId"
            placeholder="请选择材料"
            @change="handleMaterialChange"
          >
            <el-option
              v-for="item in materials"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="规格型号">
          <el-input v-model="formData.specification" placeholder="自动填充" disabled />
        </el-form-item>
        <el-form-item label="当前库存">
          <el-input
            v-model="formData.currentStock"
            placeholder="自动填充"
            disabled
            style="width: 150px"
          />
          <span style="margin-left: 10px">{{ formData.unit }}</span>
        </el-form-item>
        <el-form-item label="出库数量" prop="outboundQuantity">
          <el-input
            v-model.number="formData.outboundQuantity"
            placeholder="请输入出库数量"
            type="number"
            style="width: 150px"
          />
          <span style="margin-left: 10px">{{ formData.unit }}</span>
        </el-form-item>
        <el-form-item label="出库类型" prop="outboundType">
          <el-select v-model="formData.outboundType" placeholder="请选择出库类型">
            <el-option label="生产领用" value="1" />
            <el-option label="销售出库" value="2" />
            <el-option label="调拨出库" value="3" />
            <el-option label="其他出库" value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="出库日期" prop="outboundDate">
          <el-date-picker
            v-model="formData.outboundDate"
            type="date"
            placeholder="选择日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="操作人" prop="operator">
          <el-input v-model="formData.operator" placeholder="请输入操作人" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="formData.remark" placeholder="请输入备注" type="textarea" :rows="4" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 查看详情弹窗 -->
    <el-dialog v-model="viewDialogVisible" title="出库详情" width="600px">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="出库单号">{{ viewData.orderNo }}</el-descriptions-item>
        <el-descriptions-item label="材料名称">{{ viewData.materialName }}</el-descriptions-item>
        <el-descriptions-item label="规格型号">{{ viewData.specification }}</el-descriptions-item>
        <el-descriptions-item label="单位">{{ viewData.unit }}</el-descriptions-item>
        <el-descriptions-item label="出库数量">{{
          viewData.outboundQuantity
        }}</el-descriptions-item>
        <el-descriptions-item label="出库类型">
          <el-tag v-if="viewData.outboundType === '1'">生产领用</el-tag>
          <el-tag v-else-if="viewData.outboundType === '2'" type="primary">销售出库</el-tag>
          <el-tag v-else-if="viewData.outboundType === '3'" type="info">调拨出库</el-tag>
          <el-tag v-else type="warning">其他出库</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="操作人">{{ viewData.operator }}</el-descriptions-item>
        <el-descriptions-item label="出库日期">{{ viewData.outboundDate }}</el-descriptions-item>
        <el-descriptions-item label="备注">{{ viewData.remark || '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
  import { ref, reactive, computed } from 'vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { Plus, Delete, Download } from '@element-plus/icons-vue'
  import type { ElForm } from 'element-plus'
  import type { FormRules } from 'element-plus'

  // 类型接口定义
  interface Material {
    id: number
    name: string
    specification: string
    unit: string
    stock: number
  }

  interface OutboundRecord {
    id: number
    orderNo: string
    materialId: number
    materialName: string
    specification: string
    unit: string
    outboundQuantity: number
    outboundType: string
    operator: string
    outboundDate: string
    remark?: string
  }

  interface FormDataType {
    id: string
    orderNo: string
    materialId: string
    specification: string
    unit: string
    currentStock: number
    outboundQuantity: number
    outboundType: string
    outboundDate: string
    operator: string
    remark: string
  }

  interface SearchFormType {
    orderNo: string
    materialName: string
    outboundType: string
    dateRange: string[]
  }

  // 模拟材料数据
  const materials = ref<Material[]>([
    { id: 1, name: '钢材', specification: 'Q235, φ10mm', unit: '吨', stock: 500 },
    { id: 2, name: '塑料颗粒', specification: 'PE, 颗粒状', unit: '袋', stock: 80 },
    { id: 3, name: '电路板', specification: 'PCB-2024', unit: '块', stock: 30 },
    { id: 4, name: '纸箱', specification: '300x200x150mm', unit: '个', stock: 1000 },
    { id: 5, name: '螺丝', specification: 'M4x16mm', unit: '盒', stock: 50 }
  ])

  // 表格数据
  const loading = ref(false)
  const selectedRows = ref<OutboundRecord[]>([])
  const outboundList = ref<{
    records: OutboundRecord[]
    total: number
  }>({
    records: [
      {
        id: 1,
        orderNo: 'OUT-20240120-001',
        materialId: 1,
        materialName: '钢材',
        specification: 'Q235, φ10mm',
        unit: '吨',
        outboundQuantity: 50,
        outboundType: '1',
        operator: '张三',
        outboundDate: '2024-01-20 15:30:00',
        remark: '生产车间领用'
      },
      {
        id: 2,
        orderNo: 'OUT-20240118-002',
        materialId: 2,
        materialName: '塑料颗粒',
        specification: 'PE, 颗粒状',
        unit: '袋',
        outboundQuantity: 20,
        outboundType: '2',
        operator: '李四',
        outboundDate: '2024-01-18 10:20:00',
        remark: '销售订单出库'
      },
      {
        id: 3,
        orderNo: 'OUT-20240115-003',
        materialId: 4,
        materialName: '纸箱',
        specification: '300x200x150mm',
        unit: '个',
        outboundQuantity: 200,
        outboundType: '3',
        operator: '王五',
        outboundDate: '2024-01-15 14:45:00',
        remark: '调拨至仓库B'
      },
      {
        id: 4,
        orderNo: 'OUT-20240110-004',
        materialId: 5,
        materialName: '螺丝',
        specification: 'M4x16mm',
        unit: '盒',
        outboundQuantity: 10,
        outboundType: '4',
        operator: '赵六',
        outboundDate: '2024-01-10 09:15:00',
        remark: '维修领用'
      }
    ],
    total: 4
  })

  // 搜索表单
  const searchForm = reactive<SearchFormType>({
    orderNo: '',
    materialName: '',
    outboundType: '',
    dateRange: []
  })

  // 分页配置
  const pagination = reactive({
    current: 1,
    size: 10
  })

  // 弹窗配置
  const dialogVisible = ref(false)
  const viewDialogVisible = ref(false)
  const formRef = ref<InstanceType<typeof ElForm>>()
  const dialogTitle = computed(() => '新增出库')
  const formData = reactive<FormDataType>({
    id: '',
    orderNo: '',
    materialId: '',
    specification: '',
    unit: '',
    currentStock: 0,
    outboundQuantity: 0,
    outboundType: '',
    outboundDate: new Date().toISOString().split('T')[0],
    operator: '',
    remark: ''
  })

  // 查看详情数据
  const viewData = reactive<Partial<OutboundRecord>>({})

  // 表单验证规则
  const formRules: FormRules<FormDataType> = {
    orderNo: [{ required: true, message: '请输入出库单号', trigger: 'blur' }],
    materialId: [{ required: true, message: '请选择材料', trigger: 'change' }],
    outboundQuantity: [
      { required: true, message: '请输入出库数量', trigger: 'blur' },
      { type: 'number', min: 1, message: '出库数量不能小于1', trigger: 'blur' },
      {
        validator: (rule: any, value: number, callback: (error?: Error) => void) => {
          if (value > formData.currentStock) {
            callback(new Error('出库数量不能大于当前库存'))
          } else {
            callback()
          }
        },
        trigger: 'blur'
      }
    ],
    outboundType: [{ required: true, message: '请选择出库类型', trigger: 'change' }],
    outboundDate: [{ required: true, message: '请选择出库日期', trigger: 'change' }],
    operator: [{ required: true, message: '请输入操作人', trigger: 'blur' }]
  }

  // 处理材料选择变化
  const handleMaterialChange = (materialId: number) => {
    const material = materials.value.find((item) => item.id === materialId)
    if (material) {
      formData.specification = material.specification
      formData.unit = material.unit
      formData.currentStock = material.stock
    }
  }

  // 处理搜索
  const handleSearch = () => {
    loading.value = true
    // 模拟搜索请求
    setTimeout(() => {
      // 实际项目中这里应该调用API
      loading.value = false
      ElMessage.success('搜索成功')
    }, 500)
  }

  // 处理重置
  const handleReset = () => {
    searchForm.orderNo = ''
    searchForm.materialName = ''
    searchForm.outboundType = ''
    searchForm.dateRange = []
    handleSearch()
  }

  // 分页变化
  const handleSizeChange = (size: number) => {
    pagination.size = size
    handleSearch()
  }

  const handleCurrentChange = (current: number) => {
    pagination.current = current
    handleSearch()
  }

  // 选择变化
  const handleSelectionChange = (rows: any[]) => {
    selectedRows.value = rows
  }

  // 新增出库
  const handleAddOutbound = () => {
    // 重置表单
    formRef.value?.resetFields()
    // 重置表单数据为默认值
    formData.id = ''
    formData.orderNo = ''
    formData.materialId = ''
    formData.specification = ''
    formData.unit = ''
    formData.currentStock = 0
    formData.outboundQuantity = 0
    formData.outboundType = ''
    formData.operator = ''
    formData.remark = ''
    // 生成出库单号
    const now = new Date()
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '')
    const randomNum = Math.floor(100 + Math.random() * 900)
    formData.orderNo = `OUT-${dateStr}-${randomNum.toString().padStart(3, '0')}`
    formData.outboundDate = now.toISOString().split('T')[0]
    formData.outboundQuantity = 0
    formData.currentStock = 0
    dialogVisible.value = true
  }

  // 查看详情
  const handleView = (row: any) => {
    Object.assign(viewData, row)
    viewDialogVisible.value = true
  }

  // 提交表单
  const handleSubmit = async () => {
    try {
      await formRef.value?.validate()
      loading.value = true
      // 模拟提交请求
      setTimeout(() => {
        loading.value = false
        dialogVisible.value = false
        ElMessage.success('出库单创建成功')
        handleSearch() // 重新加载数据
      }, 500)
    } catch {
      // 验证失败，不做处理
    }
  }

  // 删除出库单
  const handleDelete = (id: number) => {
    ElMessageBox.confirm('确定要删除这个出库单吗？', '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
      .then(() => {
        loading.value = true
        // 模拟删除请求
        setTimeout(() => {
          // 在实际应用中，这里应该使用id来删除对应的出库单
          console.log('删除出库单ID:', id)
          loading.value = false
          ElMessage.success('删除成功')
          handleSearch() // 重新加载数据
        }, 300)
      })
      .catch(() => {
        // 取消删除
      })
  }

  // 批量删除
  const handleBatchDelete = () => {
    if (selectedRows.value.length === 0) {
      ElMessage.warning('请选择要删除的出库单')
      return
    }

    ElMessageBox.confirm(`确定要删除选中的 ${selectedRows.value.length} 个出库单吗？`, '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
      .then(() => {
        loading.value = true
        // 模拟批量删除请求
        setTimeout(() => {
          loading.value = false
          ElMessage.success('批量删除成功')
          selectedRows.value = [] // 清空选择
          handleSearch() // 重新加载数据
        }, 300)
      })
      .catch(() => {
        // 取消删除
      })
  }

  // 导出
  const handleExport = () => {
    loading.value = true
    // 模拟导出请求
    setTimeout(() => {
      loading.value = false
      ElMessage.success('导出成功')
    }, 500)
  }

  // 初始加载数据
  handleSearch()
</script>

<style scoped>
  .outbound-management-container {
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
    color: #303133;
  }

  .header-actions {
    display: flex;
    gap: 10px;
  }

  .search-form {
    padding: 20px;
    margin-bottom: 20px;
    background: #fff;
    border-radius: 4px;
    box-shadow: 0 2px 4px rgb(0 0 0 / 5%);
  }

  .table-container {
    padding: 20px;
    background: #fff;
    border-radius: 4px;
    box-shadow: 0 2px 4px rgb(0 0 0 / 5%);
  }

  .pagination-container {
    display: flex;
    justify-content: flex-end;
    margin-top: 20px;
  }
</style>
