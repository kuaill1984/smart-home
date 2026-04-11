<template>
  <div class="goods-list-container">
    <div class="page-header">
      <h2>商品列表</h2>
      <div class="header-actions">
        <el-button type="primary" @click="handleAddGoods">
          <el-icon><Plus /></el-icon>
          新增商品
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
        <el-form-item label="商品名称">
          <el-input
            v-model="searchForm.name"
            placeholder="请输入商品名称"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="商品分类">
          <el-select
            v-model="searchForm.category"
            placeholder="请选择商品分类"
            clearable
            style="width: 200px"
          >
            <el-option
              v-for="item in categories"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="商品状态">
          <el-select
            v-model="searchForm.status"
            placeholder="请选择商品状态"
            clearable
            style="width: 200px"
          >
            <el-option label="上架" value="1" />
            <el-option label="下架" value="0" />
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
        :data="goodsList.records"
        style="width: 100%"
        border
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="商品ID" width="80" />
        <el-table-column prop="name" label="商品名称" />
        <el-table-column prop="categoryName" label="商品分类" />
        <el-table-column prop="price" label="价格" width="100" align="right">
          <template #default="scope">¥{{ scope.row.price.toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="stock" label="库存" width="80" align="right" />
        <el-table-column prop="sales" label="销量" width="80" align="right" />
        <el-table-column prop="status" label="状态" width="80" align="center">
          <template #default="scope">
            <el-switch
              v-model="scope.row.status"
              active-value="1"
              inactive-value="0"
              @change="handleStatusChange(scope.row)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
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
          :total="goodsList.total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>

    <!-- 新增/编辑商品弹窗 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="800px">
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-form-item label="商品名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入商品名称" />
        </el-form-item>
        <el-form-item label="商品分类" prop="categoryId">
          <el-select v-model="formData.categoryId" placeholder="请选择商品分类">
            <el-option
              v-for="item in categories"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="商品价格" prop="price">
          <el-input v-model.number="formData.price" placeholder="请输入商品价格" type="number" />
        </el-form-item>
        <el-form-item label="商品库存" prop="stock">
          <el-input v-model.number="formData.stock" placeholder="请输入商品库存" type="number" />
        </el-form-item>
        <el-form-item label="商品描述">
          <el-input
            v-model="formData.description"
            placeholder="请输入商品描述"
            type="textarea"
            :rows="4"
          />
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
  const categories = ref([
    { value: 1, label: '电子产品' },
    { value: 2, label: '家居用品' },
    { value: 3, label: '服装鞋帽' },
    { value: 4, label: '食品饮料' },
    { value: 5, label: '其他商品' }
  ])

  // 表格数据
  const loading = ref(false)
  const selectedRows = ref<any[]>([])
  const goodsList = ref({
    records: [
      {
        id: 1,
        name: '智能手表',
        categoryId: 1,
        categoryName: '电子产品',
        price: 1299.0,
        stock: 50,
        sales: 120,
        status: '1',
        createTime: '2024-01-15 10:30:00'
      },
      {
        id: 2,
        name: '舒适沙发',
        categoryId: 2,
        categoryName: '家居用品',
        price: 2999.0,
        stock: 20,
        sales: 30,
        status: '1',
        createTime: '2024-01-10 14:20:00'
      },
      {
        id: 3,
        name: '纯棉T恤',
        categoryId: 3,
        categoryName: '服装鞋帽',
        price: 199.0,
        stock: 100,
        sales: 500,
        status: '1',
        createTime: '2024-01-05 09:15:00'
      },
      {
        id: 4,
        name: '有机牛奶',
        categoryId: 4,
        categoryName: '食品饮料',
        price: 69.9,
        stock: 200,
        sales: 800,
        status: '0',
        createTime: '2024-01-01 11:45:00'
      }
    ],
    current: 1,
    size: 10,
    total: 4
  })

  // 搜索表单
  const searchForm = reactive({
    name: '',
    category: '',
    status: ''
  })

  // 分页配置
  const pagination = reactive({
    current: 1,
    size: 10
  })

  // 定义商品类型接口
  interface GoodsType {
    id: string
    name: string
    categoryId: string
    price: number
    stock: number
    description: string
  }

  // 弹窗配置
  const dialogVisible = ref(false)
  const formRef = ref<InstanceType<typeof ElForm>>()
  const dialogTitle = computed(() => (formData.id ? '编辑商品' : '新增商品'))
  const formData = reactive<GoodsType>({
    id: '',
    name: '',
    categoryId: '',
    price: 0,
    stock: 0,
    description: ''
  })

  // 表单验证规则
  const formRules: FormRules<GoodsType> = {
    name: [{ required: true, message: '请输入商品名称', trigger: 'blur' }],
    categoryId: [{ required: true, message: '请选择商品分类', trigger: 'change' }],
    price: [
      { required: true, message: '请输入商品价格', trigger: 'blur' },
      { type: 'number', min: 0, message: '价格不能小于0', trigger: 'blur' }
    ],
    stock: [
      { required: true, message: '请输入商品库存', trigger: 'blur' },
      { type: 'number', min: 0, message: '库存不能小于0', trigger: 'blur' }
    ]
  } as const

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
    Object.keys(searchForm).forEach((key) => {
      searchForm[key as keyof typeof searchForm] = ''
    })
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

  // 新增商品
  const handleAddGoods = () => {
    // 重置表单
    formRef.value?.resetFields()
    // 为每个字段设置适当的默认值
    formData.id = ''
    formData.name = ''
    formData.categoryId = ''
    formData.price = 0
    formData.stock = 0
    formData.description = ''
    dialogVisible.value = true
  }

  // 编辑商品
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

  // 状态变化
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleStatusChange = (_row: any) => {
    loading.value = true
    // 模拟状态更新请求
    setTimeout(() => {
      loading.value = false
      ElMessage.success('状态更新成功')
    }, 300)
  }

  // 删除商品
  const handleDelete = (id: number) => {
    ElMessageBox.confirm('确定要删除这个商品吗？', '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
      .then(() => {
        loading.value = true
        // 模拟删除请求
        setTimeout(() => {
          console.log('删除商品ID:', id)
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
      ElMessage.warning('请选择要删除的商品')
      return
    }

    ElMessageBox.confirm(`确定要删除选中的 ${selectedRows.value.length} 个商品吗？`, '删除确认', {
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
  .goods-list-container {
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
