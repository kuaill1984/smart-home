<template>
  <div class="inbound-management-container">
    <div class="page-header">
      <h2>入库管理</h2>
      <div class="header-actions">
        <el-button type="primary" @click="handleAddInbound">
          <el-icon><Plus /></el-icon>
          新增入库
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
        <el-form-item label="入库单号">
          <el-input
            v-model="searchForm.orderNo"
            placeholder="请输入入库单号"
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
        <el-form-item label="入库类型">
          <el-select
            v-model="searchForm.inboundType"
            placeholder="请选择入库类型"
            clearable
            style="width: 200px"
          >
            <el-option label="采购入库" value="1" />
            <el-option label="生产入库" value="2" />
            <el-option label="调拨入库" value="3" />
            <el-option label="其他入库" value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="入库日期">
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
        :data="inboundList.records"
        style="width: 100%"
        border
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="orderNo" label="入库单号" width="180" />
        <el-table-column prop="materialName" label="材料名称" />
        <el-table-column prop="specification" label="规格型号" />
        <el-table-column prop="unit" label="单位" width="80" align="center" />
        <el-table-column prop="inboundQuantity" label="入库数量" width="100" align="right" />
        <el-table-column prop="inboundType" label="入库类型" width="100" align="center">
          <template #default="scope">
            <el-tag v-if="scope.row.inboundType === '1'">采购入库</el-tag>
            <el-tag v-else-if="scope.row.inboundType === '2'" type="primary">生产入库</el-tag>
            <el-tag v-else-if="scope.row.inboundType === '3'" type="info">调拨入库</el-tag>
            <el-tag v-else type="warning">其他入库</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="supplierName" label="供应商" width="120" />
        <el-table-column prop="operator" label="操作人" width="120" />
        <el-table-column prop="inboundDate" label="入库日期" width="180" />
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
          :total="inboundList.total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>

    <!-- 新增/编辑入库弹窗 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="800px">
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-form-item label="入库单号" prop="orderNo">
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
        <el-form-item label="单位">
          <el-input v-model="formData.unit" placeholder="自动填充" disabled style="width: 100px" />
        </el-form-item>
        <el-form-item label="入库数量" prop="inboundQuantity">
          <el-input
            v-model.number="formData.inboundQuantity"
            placeholder="请输入入库数量"
            type="number"
            style="width: 150px"
          />
          <span style="margin-left: 10px">{{ formData.unit }}</span>
        </el-form-item>
        <el-form-item label="入库类型" prop="inboundType">
          <el-select v-model="formData.inboundType" placeholder="请选择入库类型">
            <el-option label="采购入库" value="1" />
            <el-option label="生产入库" value="2" />
            <el-option label="调拨入库" value="3" />
            <el-option label="其他入库" value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="供应商" prop="supplierName">
          <el-input v-model="formData.supplierName" placeholder="请输入供应商名称" />
        </el-form-item>
        <el-form-item label="入库日期" prop="inboundDate">
          <el-date-picker
            v-model="formData.inboundDate"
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
    <el-dialog v-model="viewDialogVisible" title="入库详情" width="600px">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="入库单号">{{ viewData.orderNo }}</el-descriptions-item>
        <el-descriptions-item label="材料名称">{{ viewData.materialName }}</el-descriptions-item>
        <el-descriptions-item label="规格型号">{{ viewData.specification }}</el-descriptions-item>
        <el-descriptions-item label="单位">{{ viewData.unit }}</el-descriptions-item>
        <el-descriptions-item label="入库数量">{{ viewData.inboundQuantity }}</el-descriptions-item>
        <el-descriptions-item label="入库类型">
          <el-tag v-if="viewData.inboundType === '1'">采购入库</el-tag>
          <el-tag v-else-if="viewData.inboundType === '2'" type="primary">生产入库</el-tag>
          <el-tag v-else-if="viewData.inboundType === '3'" type="info">调拨入库</el-tag>
          <el-tag v-else type="warning">其他入库</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="供应商">{{ viewData.supplierName }}</el-descriptions-item>
        <el-descriptions-item label="操作人">{{ viewData.operator }}</el-descriptions-item>
        <el-descriptions-item label="入库日期">{{ viewData.inboundDate }}</el-descriptions-item>
        <el-descriptions-item label="备注">{{ viewData.remark || '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
  import { ref, reactive, computed } from 'vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { Plus, Delete, Download } from '@element-plus/icons-vue'
  import type { ElForm, FormRules } from 'element-plus'

  // 模拟材料数据
  const materials = ref([
    { id: 1, name: '钢材', specification: 'Q235, φ10mm', unit: '吨' },
    { id: 2, name: '塑料颗粒', specification: 'PE, 颗粒状', unit: '袋' },
    { id: 3, name: '电路板', specification: 'PCB-2024', unit: '块' },
    { id: 4, name: '纸箱', specification: '300x200x150mm', unit: '个' },
    { id: 5, name: '螺丝', specification: 'M4x16mm', unit: '盒' }
  ])

  // 表格数据
  const loading = ref(false)
  const selectedRows = ref<any[]>([])
  const inboundList = ref({
    records: [
      {
        id: 1,
        orderNo: 'IN-20240120-001',
        materialId: 1,
        materialName: '钢材',
        specification: 'Q235, φ10mm',
        unit: '吨',
        inboundQuantity: 100,
        inboundType: '1',
        supplierName: '钢铁供应商',
        operator: '张三',
        inboundDate: '2024-01-20 15:30:00',
        remark: '采购订单入库'
      },
      {
        id: 2,
        orderNo: 'IN-20240118-002',
        materialId: 3,
        materialName: '电路板',
        specification: 'PCB-2024',
        unit: '块',
        inboundQuantity: 50,
        inboundType: '2',
        supplierName: '本厂生产',
        operator: '李四',
        inboundDate: '2024-01-18 10:20:00',
        remark: '生产完工入库'
      },
      {
        id: 3,
        orderNo: 'IN-20240115-003',
        materialId: 2,
        materialName: '塑料颗粒',
        specification: 'PE, 颗粒状',
        unit: '袋',
        inboundQuantity: 30,
        inboundType: '3',
        supplierName: '仓库A',
        operator: '王五',
        inboundDate: '2024-01-15 14:45:00',
        remark: '从仓库A调拨'
      },
      {
        id: 4,
        orderNo: 'IN-20240110-004',
        materialId: 5,
        materialName: '螺丝',
        specification: 'M4x16mm',
        unit: '盒',
        inboundQuantity: 20,
        inboundType: '4',
        supplierName: '应急采购',
        operator: '赵六',
        inboundDate: '2024-01-10 09:15:00',
        remark: '紧急补充库存'
      }
    ],
    current: 1,
    size: 10,
    total: 4
  })

  // 搜索表单
  const searchForm = reactive({
    orderNo: '',
    materialName: '',
    inboundType: '',
    dateRange: [] as string[]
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
  const dialogTitle = computed(() => '新增入库')

  // 定义入库单类型接口
  interface InboundType {
    id: string
    orderNo: string
    materialId: string
    specification: string
    unit: string
    inboundQuantity: number
    inboundType: string
    supplierName: string
    inboundDate: string
    operator: string
    remark: string
  }

  const formData = reactive<InboundType>({
    id: '',
    orderNo: '',
    materialId: '',
    specification: '',
    unit: '',
    inboundQuantity: 0,
    inboundType: '',
    supplierName: '',
    inboundDate: new Date().toISOString().split('T')[0],
    operator: '',
    remark: ''
  })

  // 查看详情数据
  const viewData = reactive<Partial<InboundType> & { materialName?: string }>({})

  // 表单验证规则
  const formRules: FormRules<InboundType> = {
    orderNo: [{ required: true, message: '请输入入库单号', trigger: 'blur' }],
    materialId: [{ required: true, message: '请选择材料', trigger: 'change' }],
    inboundQuantity: [
      { required: true, message: '请输入入库数量', trigger: 'blur' },
      { type: 'number', min: 1, message: '入库数量必须大于0', trigger: 'blur' }
    ],
    inboundType: [{ required: true, message: '请选择入库类型', trigger: 'change' }],
    supplierName: [{ required: true, message: '请输入供应商名称', trigger: 'blur' }],
    inboundDate: [{ required: true, message: '请选择入库日期', trigger: 'change' }],
    operator: [{ required: true, message: '请输入操作人', trigger: 'blur' }]
  } as const

  // 处理材料选择变化
  const handleMaterialChange = (materialId: number) => {
    const material = materials.value.find((item) => item.id === materialId)
    if (material) {
      formData.specification = material.specification
      formData.unit = material.unit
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
    searchForm.inboundType = ''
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

  // 新增入库
  const handleAddInbound = () => {
    // 重置表单
    formRef.value?.resetFields()
    // 为每个字段设置适当的默认值
    formData.id = ''
    formData.materialId = ''
    formData.specification = ''
    formData.unit = ''
    formData.inboundQuantity = 0
    formData.inboundType = ''
    formData.supplierName = ''
    formData.operator = ''
    formData.remark = ''
    // 生成入库单号
    const now = new Date()
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '')
    const randomNum = Math.floor(100 + Math.random() * 900)
    formData.orderNo = `IN-${dateStr}-${randomNum.toString().padStart(3, '0')}`
    formData.inboundDate = now.toISOString().split('T')[0]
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
        ElMessage.success('入库单创建成功')
        handleSearch() // 重新加载数据
      }, 500)
    } catch {
      // 验证失败，不做处理
    }
  }

  // 删除入库单
  const handleDelete = (id: number) => {
    ElMessageBox.confirm('确定要删除这个入库单吗？', '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
      .then(() => {
        loading.value = true
        // 模拟删除请求
        setTimeout(() => {
          // 在实际项目中，这里应该使用id来删除特定的入库单
          console.log('删除入库单ID:', id)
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
      ElMessage.warning('请选择要删除的入库单')
      return
    }

    ElMessageBox.confirm(`确定要删除选中的 ${selectedRows.value.length} 个入库单吗？`, '删除确认', {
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
  .inbound-management-container {
    padding: 20px;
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
