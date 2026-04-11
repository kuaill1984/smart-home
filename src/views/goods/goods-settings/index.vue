<template>
  <div class="goods-settings-container">
    <div class="page-header">
      <h2>商品设置</h2>
    </div>

    <!-- 标签页 -->
    <el-tabs v-model="activeTab" type="border-card">
      <!-- 基本设置 -->
      <el-tab-pane label="基本设置" name="basic">
        <div class="settings-form">
          <el-form :model="basicSettings" label-width="120px">
            <el-form-item label="默认商品分类">
              <el-select v-model="basicSettings.defaultCategory" placeholder="请选择默认商品分类">
                <el-option label="电子产品" value="1" />
                <el-option label="服装配饰" value="2" />
                <el-option label="家居用品" value="3" />
                <el-option label="食品饮料" value="4" />
              </el-select>
            </el-form-item>
            <el-form-item label="默认商品状态">
              <el-select v-model="basicSettings.defaultStatus" placeholder="请选择默认商品状态">
                <el-option label="上架" value="1" />
                <el-option label="下架" value="0" />
              </el-select>
            </el-form-item>
            <el-form-item label="自动库存预警">
              <el-switch v-model="basicSettings.enableStockWarning" />
            </el-form-item>
            <el-form-item label="库存预警值" v-if="basicSettings.enableStockWarning">
              <el-input-number v-model="basicSettings.stockWarningValue" :min="1" :max="1000" />
            </el-form-item>
            <el-form-item label="价格小数位数">
              <el-select v-model="basicSettings.priceDecimalPlaces" placeholder="请选择价格小数位数">
                <el-option label="0位" value="0" />
                <el-option label="1位" value="1" />
                <el-option label="2位" value="2" />
                <el-option label="3位" value="3" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="saveBasicSettings">保存设置</el-button>
            </el-form-item>
          </el-form>
        </div>
      </el-tab-pane>

      <!-- 分类管理 -->
      <el-tab-pane label="分类管理" name="category">
        <div class="category-management">
          <div class="category-header">
            <el-button type="primary" @click="showAddCategoryDialog">新增分类</el-button>
          </div>
          <el-table
            v-loading="loading"
            :data="categoryList"
            style="width: 100%"
            border
          >
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="name" label="分类名称" />
            <el-table-column prop="parentName" label="父分类" />
            <el-table-column prop="level" label="层级" width="80" align="center" />
            <el-table-column prop="sortOrder" label="排序" width="80" align="center" />
            <el-table-column prop="status" label="状态" width="80" align="center">
              <template #default="scope">
                <el-switch
                  v-model="scope.row.status"
                  active-color="#13ce66"
                  inactive-color="#ff4949"
                  @change="handleCategoryStatusChange(scope.row)"
                />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="180" fixed="right">
              <template #default="scope">
                <el-button link type="primary" size="small" @click="handleEditCategory(scope.row)"
                  >编辑</el-button
                >
                <el-button link type="danger" size="small" @click="handleDeleteCategory(scope.row.id)"
                  >删除</el-button
                >
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>

      <!-- 单位管理 -->
      <el-tab-pane label="单位管理" name="unit">
        <div class="unit-management">
          <div class="unit-header">
            <el-button type="primary" @click="showAddUnitDialog">新增单位</el-button>
          </div>
          <el-table
            v-loading="loading"
            :data="unitList"
            style="width: 100%"
            border
          >
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="name" label="单位名称" />
            <el-table-column prop="symbol" label="单位符号" />
            <el-table-column prop="description" label="描述" />
            <el-table-column label="操作" width="180" fixed="right">
              <template #default="scope">
                <el-button link type="primary" size="small" @click="handleEditUnit(scope.row)"
                  >编辑</el-button
                >
                <el-button link type="danger" size="small" @click="handleDeleteUnit(scope.row.id)"
                  >删除</el-button
                >
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>

      <!-- 品牌管理 -->
      <el-tab-pane label="品牌管理" name="brand">
        <div class="brand-management">
          <div class="brand-header">
            <el-button type="primary" @click="showAddBrandDialog">新增品牌</el-button>
          </div>
          <el-table
            v-loading="loading"
            :data="brandList"
            style="width: 100%"
            border
          >
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="name" label="品牌名称" />
            <el-table-column prop="logo" label="品牌Logo" width="120">
              <template #default="scope">
                <el-image
                  v-if="scope.row.logo"
                  :src="scope.row.logo"
                  :preview-src-list="[scope.row.logo]"
                  style="width: 40px; height: 40px"
                  fit="contain"
                />
                <span v-else>无</span>
              </template>
            </el-table-column>
            <el-table-column prop="description" label="品牌描述" />
            <el-table-column label="操作" width="180" fixed="right">
              <template #default="scope">
                <el-button link type="primary" size="small" @click="handleEditBrand(scope.row)"
                  >编辑</el-button
                >
                <el-button link type="danger" size="small" @click="handleDeleteBrand(scope.row.id)"
                  >删除</el-button
                >
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>
    </el-tabs>

    <!-- 分类编辑对话框 -->
    <el-dialog v-model="categoryDialogVisible" title="分类编辑" width="500px">
      <el-form :model="currentCategory" label-width="100px">
        <el-form-item label="分类名称" prop="name">
          <el-input v-model="currentCategory.name" placeholder="请输入分类名称" />
        </el-form-item>
        <el-form-item label="父分类" prop="parentId">
          <el-select v-model="currentCategory.parentId" placeholder="请选择父分类">
            <el-option label="无父分类" value="0" />
            <el-option v-for="cat in categoryList" :key="cat.id" :label="cat.name" :value="cat.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="排序" prop="sortOrder">
          <el-input-number v-model="currentCategory.sortOrder" :min="0" :max="999" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="categoryDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveCategory">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 单位编辑对话框 -->
    <el-dialog v-model="unitDialogVisible" title="单位编辑" width="500px">
      <el-form :model="currentUnit" label-width="100px">
        <el-form-item label="单位名称" prop="name">
          <el-input v-model="currentUnit.name" placeholder="请输入单位名称" />
        </el-form-item>
        <el-form-item label="单位符号" prop="symbol">
          <el-input v-model="currentUnit.symbol" placeholder="请输入单位符号" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="currentUnit.description" placeholder="请输入单位描述" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="unitDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveUnit">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 品牌编辑对话框 -->
    <el-dialog v-model="brandDialogVisible" title="品牌编辑" width="500px">
      <el-form :model="currentBrand" label-width="100px">
        <el-form-item label="品牌名称" prop="name">
          <el-input v-model="currentBrand.name" placeholder="请输入品牌名称" />
        </el-form-item>
        <el-form-item label="品牌Logo" prop="logo">
          <el-upload
            class="avatar-uploader"
            action=""
            :show-file-list="false"
            :on-success="handleLogoUploadSuccess"
            :before-upload="beforeLogoUpload"
          >
            <img v-if="currentBrand.logo" :src="currentBrand.logo" class="avatar" />
            <i v-else class="el-icon-plus avatar-uploader-icon"></i>
          </el-upload>
        </el-form-item>
        <el-form-item label="品牌描述" prop="description">
          <el-input v-model="currentBrand.description" placeholder="请输入品牌描述" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="brandDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveBrand">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import type { UploadRawFile } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { useCommon } from '@/composables/useCommon'
import { queryCategoryList, saveCategory as apiSaveCategory, updateCategory, deleteCategory } from '@/api/categoryApi'
import { queryUnitList, saveUnit as apiSaveUnit, updateUnit, deleteUnit } from '@/api/unitApi'
import { queryBrandList, saveBrand as apiSaveBrand, updateBrand, deleteBrand } from '@/api/brandApi'
// 商品设置API
import { getBasicSettings, updateBasicSettings } from '@/api/goodsSettingsApi'

// 定义类型接口
interface BasicSettings {
  defaultCategory: string
  defaultStatus: number
  enableStockWarning: boolean
  stockWarningValue: number
  priceDecimalPlaces: number
}

interface Category {
  id: number
  name: string
  parentId: number
  parentName?: string
  sortOrder: number
  status: number
  level?: number
}

interface Unit {
  id: number
  name: string
  symbol: string
  description: string
}

interface Brand {
  id: number
  name: string
  logo?: string
  description: string
}

// 激活的标签页
const activeTab = ref<string>('basic')

// 加载状态
const loading = ref<boolean>(false)

// 基本设置
const basicSettings = reactive<BasicSettings>({
  defaultCategory: '',
  defaultStatus: 1,
  enableStockWarning: true,
  stockWarningValue: 10,
  priceDecimalPlaces: 2
})

// 分类数据
const categoryList = ref<Category[]>([])
const categoryDialogVisible = ref<boolean>(false)
const currentCategory = reactive<Category>({
  id: 0,
  name: '',
  parentId: 0,
  sortOrder: 0,
  status: 1
})

// 单位数据
const unitList = ref<Unit[]>([])
const unitDialogVisible = ref<boolean>(false)
const currentUnit = reactive<Unit>({
  id: 0,
  name: '',
  symbol: '',
  description: ''
})

// 品牌数据
const brandList = ref<Brand[]>([])
const brandDialogVisible = ref<boolean>(false)
const currentBrand = reactive<Brand>({
  id: 0,
  name: '',
  logo: '',
  description: ''
})

// 初始化
onMounted(() => {
  initData()
})

// 初始化数据
const initData = async (): Promise<void> => {
  await Promise.all([
    loadBasicSettings(),
    loadCategoryList(),
    loadUnitList(),
    loadBrandList()
  ])
}

// 加载基本设置
const loadBasicSettings = async (): Promise<void> => {
  try {
    const res = await getBasicSettings()
    // 确保res的类型与BasicSettings接口兼容
    if (res && typeof res === 'object') {
      Object.assign(basicSettings, {
        defaultCategory: res.defaultCategory || '',
        defaultStatus: res.defaultStatus || 1,
        enableStockWarning: res.enableStockWarning ?? true,
        stockWarningValue: res.stockWarningValue || 10,
        priceDecimalPlaces: res.priceDecimalPlaces || 2
      })
    }
  } catch (error) {
    ElMessage.error('加载基本设置失败')
  }
}

// 加载分类列表
const loadCategoryList = async (): Promise<void> => {
  loading.value = true
  try {
    const res = await queryCategoryList()
    categoryList.value = res.data || []
  } catch (error) {
    ElMessage.error('加载分类列表失败')
  } finally {
    loading.value = false
  }
}

// 加载单位列表
const loadUnitList = async (): Promise<void> => {
  try {
    const res = await queryUnitList()
    unitList.value = res.data || []
  } catch (error) {
    ElMessage.error('加载单位列表失败')
  }
}

// 加载品牌列表
const loadBrandList = async (): Promise<void> => {
  try {
    const res = await queryBrandList()
    brandList.value = res.data || []
  } catch (error) {
    ElMessage.error('加载品牌列表失败')
  }
}

// 保存基本设置
const saveBasicSettings = async (): Promise<void> => {
  try {
    await updateBasicSettings(basicSettings)
    ElMessage.success('保存成功')
  } catch (error) {
    ElMessage.error('保存失败')
  }
}

// 显示新增分类对话框
const showAddCategoryDialog = (): void => {
  Object.assign(currentCategory, {
    id: 0,
    name: '',
    parentId: 0,
    sortOrder: 0,
    status: 1
  })
  categoryDialogVisible.value = true
}

// 编辑分类
const handleEditCategory = (row: Category): void => {
  Object.assign(currentCategory, row)
  categoryDialogVisible.value = true
}

// 保存分类
const saveCategory = async (): Promise<void> => {
  try {
    if (currentCategory.id > 0) {
      await updateCategory(currentCategory)
      ElMessage.success('更新成功')
    } else {
      await apiSaveCategory(currentCategory)
      ElMessage.success('添加成功')
    }
    categoryDialogVisible.value = false
    await loadCategoryList()
  } catch (error) {
    ElMessage.error(currentCategory.id > 0 ? '更新失败' : '添加失败')
  }
}

// 删除分类
const handleDeleteCategory = async (id: number): Promise<void> => {
  try {
    await deleteCategory(id)
    ElMessage.success('删除成功')
    await loadCategoryList()
  } catch (error) {
    ElMessage.error('删除失败')
  }
}

// 修改分类状态
const handleCategoryStatusChange = async (row: Category): Promise<void> => {
  try {
    await updateCategory({ id: row.id, status: row.status })
    ElMessage.success('状态更新成功')
  } catch (error) {
    ElMessage.error('状态更新失败')
    // 恢复原来的状态
    row.status = row.status === 1 ? 0 : 1
  }
}

// 显示新增单位对话框
const showAddUnitDialog = (): void => {
  Object.assign(currentUnit, {
    id: 0,
    name: '',
    symbol: '',
    description: ''
  })
  unitDialogVisible.value = true
}

// 编辑单位
const handleEditUnit = (row: Unit): void => {
  Object.assign(currentUnit, row)
  unitDialogVisible.value = true
}

// 保存单位
const saveUnit = async (): Promise<void> => {
  try {
    if (currentUnit.id > 0) {
      await updateUnit(currentUnit)
      ElMessage.success('更新成功')
    } else {
      await apiSaveUnit(currentUnit)
      ElMessage.success('添加成功')
    }
    unitDialogVisible.value = false
    await loadUnitList()
  } catch (error) {
    ElMessage.error(currentUnit.id > 0 ? '更新失败' : '添加失败')
  }
}

// 删除单位
const handleDeleteUnit = async (id: number): Promise<void> => {
  try {
    await deleteUnit(id)
    ElMessage.success('删除成功')
    await loadUnitList()
  } catch (error) {
    ElMessage.error('删除失败')
  }
}

// 显示新增品牌对话框
const showAddBrandDialog = (): void => {
  Object.assign(currentBrand, {
    id: 0,
    name: '',
    logo: '',
    description: ''
  })
  brandDialogVisible.value = true
}

// 编辑品牌
const handleEditBrand = (row: Brand): void => {
  Object.assign(currentBrand, row)
  brandDialogVisible.value = true
}

// 保存品牌
const saveBrand = async (): Promise<void> => {
  try {
    if (currentBrand.id > 0) {
      await updateBrand(currentBrand)
      ElMessage.success('更新成功')
    } else {
      await apiSaveBrand(currentBrand)
      ElMessage.success('添加成功')
    }
    brandDialogVisible.value = false
    await loadBrandList()
  } catch (error) {
    ElMessage.error(currentBrand.id > 0 ? '更新失败' : '添加失败')
  }
}

// 删除品牌
const handleDeleteBrand = async (id: number): Promise<void> => {
  try {
    await deleteBrand(id)
    ElMessage.success('删除成功')
    await loadBrandList()
  } catch (error) {
    ElMessage.error('删除失败')
  }
}

// 处理Logo上传成功
const handleLogoUploadSuccess = (response: any, uploadFile: any, uploadFiles: any[]): void => {
  currentBrand.logo = URL.createObjectURL(uploadFile.raw)
}

// Logo上传前校验
const beforeLogoUpload = (file: File): boolean | Promise<boolean> => {
  const isJPG = file.type === 'image/jpeg'
  const isPNG = file.type === 'image/png'
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isJPG && !isPNG) {
    ElMessage.error('上传头像图片只能是 JPG/PNG 格式!')
  }
  if (!isLt2M) {
    ElMessage.error('上传头像图片大小不能超过 2MB!')
  }
  return (isJPG || isPNG) && isLt2M
}
</script>

<style scoped>
.goods-settings-container {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.settings-form {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.category-management,
.unit-management,
.brand-management {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.category-header,
.unit-header,
.brand-header {
  margin-bottom: 20px;
}

.avatar-uploader .el-upload {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
}

.avatar-uploader .el-upload:hover {
  border-color: #409eff;
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 178px;
  height: 178px;
  line-height: 178px;
  text-align: center;
}

.avatar {
  width: 178px;
  height: 178px;
  display: block;
}
</style>