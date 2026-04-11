<template>
  <div class="material-list-container">
    <div class="page-header">
      <h2>材料列表</h2>
      <div class="header-actions">
        <el-button type="primary" @click="handleAddMaterial">
          <el-icon><Plus /></el-icon>
          新增材料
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
        <el-form-item label="材料名称">
          <el-input
            v-model="searchForm.name"
            placeholder="请输入材料名称"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="材料类型">
          <el-select
            v-model="searchForm.type"
            placeholder="请选择材料类型"
            clearable
            style="width: 200px"
          >
            <el-option
              v-for="item in materialTypes"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="库存状态">
          <el-select
            v-model="searchForm.stockStatus"
            placeholder="请选择库存状态"
            clearable
            style="width: 200px"
          >
            <el-option label="充足" value="1" />
            <el-option label="不足" value="0" />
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
        :data="materialList.records"
        style="width: 100%"
        border
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="材料ID" width="80" />
        <el-table-column prop="name" label="材料名称" />
        <el-table-column prop="typeName" label="材料类型" />
        <el-table-column prop="specification" label="规格型号" />
        <el-table-column prop="unit" label="单位" width="80" align="center" />
        <el-table-column prop="stock" label="库存数量" width="100" align="right">
          <template #default="scope">
            <span :class="{ 'stock-warning': scope.row.stock <= scope.row.minStock }">
              {{ scope.row.stock }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="minStock" label="最低库存" width="100" align="right" />
        <el-table-column prop="stockStatus" label="库存状态" width="90" align="center">
          <template #default="scope">
            <el-tag :type="scope.row.stockStatus === '1' ? 'success' : 'danger'">
              {{ scope.row.stockStatus === '1' ? '充足' : '不足' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="lastUpdateTime" label="更新时间" width="180" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="scope">
            <el-button link type="primary" size="small" @click="handleEdit(scope.row)"
              >编辑</el-button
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
          :total="materialList.total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>

    <!-- 新增/编辑材料弹窗 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="700px">
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-form-item label="材料名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入材料名称" />
        </el-form-item>
        <el-form-item label="材料类型" prop="typeId">
          <el-select v-model="formData.typeId" placeholder="请选择材料类型">
            <el-option
              v-for="item in materialTypes"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="规格型号" prop="specification">
          <el-input v-model="formData.specification" placeholder="请输入规格型号" />
        </el-form-item>
        <el-form-item label="单位" prop="unit">
          <el-input v-model="formData.unit" placeholder="请输入单位" />
        </el-form-item>
        <el-form-item label="库存数量" prop="stock">
          <el-input v-model.number="formData.stock" placeholder="请输入库存数量" type="number" />
        </el-form-item>
        <el-form-item label="最低库存" prop="minStock">
          <el-input v-model.number="formData.minStock" placeholder="请输入最低库存" type="number" />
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
  </div>
</template>

<script setup lang="ts">
  import { ref, reactive, computed } from 'vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { Plus, Delete, Download } from '@element-plus/icons-vue'
  import type { ElForm, FormRules } from 'element-plus'

  // 模拟数据
  const materialTypes = ref([
    { value: 1, label: '原材料' },
    { value: 2, label: '半成品' },
    { value: 3, label: '成品' },
    { value: 4, label: '辅料' },
    { value: 5, label: '包装材料' }
  ])

  // 表格数据
  const loading = ref(false)
  const selectedRows = ref<any[]>([])
  const materialList = ref({
    records: [
      {
        id: 1,
        name: '钢材',
        typeId: 1,
        typeName: '原材料',
        specification: 'Q235, φ10mm',
        unit: '吨',
        stock: 500,
        minStock: 100,
        stockStatus: '1',
        lastUpdateTime: '2024-01-20 15:30:00'
      },
      {
        id: 2,
        name: '塑料颗粒',
        typeId: 1,
        typeName: '原材料',
        specification: 'PE, 颗粒状',
        unit: '袋',
        stock: 80,
        minStock: 50,
        stockStatus: '1',
        lastUpdateTime: '2024-01-18 10:20:00'
      },
      {
        id: 3,
        name: '电路板',
        typeId: 2,
        typeName: '半成品',
        specification: 'PCB-2024',
        unit: '块',
        stock: 30,
        minStock: 50,
        stockStatus: '0',
        lastUpdateTime: '2024-01-15 14:45:00'
      },
      {
        id: 4,
        name: '纸箱',
        typeId: 5,
        typeName: '包装材料',
        specification: '300x200x150mm',
        unit: '个',
        stock: 1000,
        minStock: 200,
        stockStatus: '1',
        lastUpdateTime: '2024-01-10 09:15:00'
      },
      {
        id: 5,
        name: '螺丝',
        typeId: 4,
        typeName: '辅料',
        specification: 'M4x16mm',
        unit: '盒',
        stock: 50,
        minStock: 100,
        stockStatus: '0',
        lastUpdateTime: '2024-01-05 16:30:00'
      }
    ],
    current: 1,
    size: 10,
    total: 5
  })

  // 搜索表单
  const searchForm = reactive({
    name: '',
    type: '',
    stockStatus: ''
  })

  // 分页配置
  const pagination = reactive({
    current: 1,
    size: 10
  })

  // 类型定义
  interface MaterialType {
    id: string
    name: string
    typeId: string
    specification: string
    unit: string
    stock: number
    minStock: number
    remark: string
  }

  // 弹窗配置
  const dialogVisible = ref(false)
  const formRef = ref<InstanceType<typeof ElForm>>()
  const dialogTitle = computed(() => (formData.id ? '编辑材料' : '新增材料'))
  const formData = reactive<MaterialType>({
    id: '',
    name: '',
    typeId: '',
    specification: '',
    unit: '',
    stock: 0,
    minStock: 0,
    remark: ''
  })

  // 表单验证规则
  const formRules: FormRules<MaterialType> = {
    name: [{ required: true, message: '请输入材料名称', trigger: 'blur' }],
    typeId: [{ required: true, message: '请选择材料类型', trigger: 'change' }],
    specification: [{ required: true, message: '请输入规格型号', trigger: 'blur' }],
    unit: [{ required: true, message: '请输入单位', trigger: 'blur' }],
    stock: [
      { required: true, message: '请输入库存数量', trigger: 'blur' },
      { type: 'number' as const, min: 0, message: '库存数量不能小于0', trigger: 'blur' }
    ],
    minStock: [
      { required: true, message: '请输入最低库存', trigger: 'blur' },
      { type: 'number' as const, min: 0, message: '最低库存不能小于0', trigger: 'blur' }
    ]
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
    searchForm.name = ''
    searchForm.type = ''
    searchForm.stockStatus = ''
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

  // 新增材料
  const handleAddMaterial = () => {
    // 重置表单
    formRef.value?.resetFields()
    formData.id = ''
    formData.name = ''
    formData.typeId = ''
    formData.specification = ''
    formData.unit = ''
    formData.stock = 0
    formData.minStock = 0
    formData.remark = ''
    dialogVisible.value = true
  }

  // 编辑材料
  const handleEdit = (row: any) => {
    // 填充表单数据
    Object.assign(formData, row)
    dialogVisible.value = true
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
        ElMessage.success(formData.id ? '编辑成功' : '新增成功')
        handleSearch() // 重新加载数据
      }, 500)
    } catch {
      // 验证失败，不做处理
    }
  }

  // 删除材料
  const handleDelete = (id: number) => {
    ElMessageBox.confirm('确定要删除这个材料吗？', '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
      .then(() => {
        loading.value = true
        // 模拟删除请求
        setTimeout(() => {
          console.log('删除材料ID:', id)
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
      ElMessage.warning('请选择要删除的材料')
      return
    }

    ElMessageBox.confirm(`确定要删除选中的 ${selectedRows.value.length} 个材料吗？`, '删除确认', {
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
  .material-list-container {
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

  .stock-warning {
    font-weight: bold;
    color: #f56c6c;
  }
</style>
