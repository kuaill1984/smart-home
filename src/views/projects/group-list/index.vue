<template>
  <div class="group-list-container">
    <div class="layout-wrapper">
      <!-- 左侧集团名称列表 -->
      <div class="sidebar">
        <div class="sidebar-top">
          <h3>集团列表</h3>
        </div>
        <div class="sidebar-actions">
          <el-button type="primary" size="small" @click="handleAddGroup">新增</el-button>
          <el-button type="info" size="small" @click="handleEditGroup" :disabled="!selectedGroup">修改</el-button>
          <el-button type="danger" size="small" @click="handleDeleteGroup" :disabled="!selectedGroup">删除</el-button>
        </div>
        <div class="group-list">
          <div
            v-for="group in groupData"
            :key="(group as any)?.id || ''"
            :class="['group-item', { active: selectedGroup && (selectedGroup as any)?.id === (group as any)?.id }]"
            @click="selectGroup(group)"
          >
            {{ (group as any)?.groupName || '' }}
          </div>
        </div>
      </div>

      <!-- 右侧内容区域 -->
      <div class="content">
        <!-- 顶部导航标签页 -->
        <div class="nav-tabs">
          <el-tabs v-model="activeTab">
            <el-tab-pane label="门店管理" name="stores" @tab-click="handleTabChange('stores')">
              <div v-if="selectedGroup" class="tab-content">
                <div class="tab-header">
                  <h3>{{ (selectedGroup as any)?.groupName || '' }} - 门店管理</h3>
                  <el-button type="primary" size="small" @click="handleAddStore">新建门店</el-button>
                  <el-button type="info" size="small" @click="handleEditStore" :disabled="!selectedStore">修改门店</el-button>
                  <el-button type="danger" size="small" @click="handleDeleteStore" :disabled="!selectedStore">删除门店</el-button>
                </div>
                <div class="tab-body">
                  <div class="table-wrapper">
                    <el-table 
                      :data="storeData" 
                      style="width: 100%"
                      @row-click="selectStore"
                      highlight-current-row
                      row-key="id"
                      :current-row-key="selectedStore?.id"
                      :max-height="'calc(100vh - 300px)'"
                    >
                      <el-table-column prop="hotelName" label="酒店名称" width="120" />
                      <el-table-column prop="storeName" label="门店名称" width="150" />
                      <el-table-column prop="address" label="门店地址" min-width="180" />
                      <el-table-column prop="phone" label="联系电话" width="120" />
                      <el-table-column prop="manager" label="负责人" width="100" />
                      <el-table-column prop="description" label="备注" min-width="150" />
                    </el-table>
                  </div>
                  
                  <!-- 分页 -->
                  <div v-if="storePagination.total > 0" class="pagination-container">
                    <el-pagination
                      v-model:current-page="storePagination.current"
                      v-model:page-size="storePagination.size"
                      :page-sizes="[10, 20, 50, 100]"
                      layout="total, sizes, prev, pager, next, jumper"
                      :total="storePagination.total"
                      @size-change="() => loadStoreList()"
                      @current-change="() => loadStoreList()"
                    />
                  </div>
                </div>
              </div>
              <div v-else class="empty-content">
                <el-empty description="请先选择一个集团" />
              </div>
            </el-tab-pane>
            <el-tab-pane label="人员管理" name="personnel">
              <div v-if="selectedGroup" class="tab-content">
                <div class="tab-header">
                  <h3>{{ (selectedGroup as any)?.groupName || '' }} - 人员管理</h3>
                  <el-button type="primary" size="small" @click="handleAddPersonnel">新建人员</el-button>
                </div>
                <div class="tab-body">
                  <p>这里是人员管理内容区域。</p>
                </div>
              </div>
              <div v-else class="empty-content">
                <el-empty description="请先选择一个集团" />
              </div>
            </el-tab-pane>
            <el-tab-pane label="运营管理" name="operations">
              <div v-if="selectedGroup" class="tab-content">
                <div class="tab-header">
                  <h3>{{ (selectedGroup as any)?.groupName || '' }} - 运营管理</h3>
                  <el-button type="primary" size="small" @click="handleAddOperation">新建运营</el-button>
                  <el-button type="danger" size="small" @click="handleDeleteOperation">删除运营</el-button>
                </div>
                <div class="tab-body">
                  <p>这里是运营管理内容区域。</p>
                </div>
              </div>
              <div v-else class="empty-content">
                <el-empty description="请先选择一个集团" />
              </div>
            </el-tab-pane>
          </el-tabs>
        </div>
      </div>
    </div>

    <!-- 新增/编辑集团对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
      <el-form :model="formData" label-width="100px">
        <el-form-item label="集团名称">
          <el-input v-model="formData.groupName" placeholder="请输入集团名称" />
        </el-form-item>
        <el-form-item label="集团描述">
          <el-input v-model="formData.description" type="textarea" placeholder="请输入集团描述" />
        </el-form-item>
        <el-form-item label="负责人">
          <el-input v-model="formData.leader" placeholder="请输入负责人" />
        </el-form-item>
        <el-form-item label="联系电话">
          <el-input v-model="formData.contactPhone" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="联系邮箱">
          <el-input v-model="formData.contactEmail" placeholder="请输入联系邮箱" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">确定</el-button>
      </template>
    </el-dialog>
    
    <!-- 新增/编辑门店对话框 -->
    <el-dialog v-model="storeDialogVisible" :title="storeDialogTitle" width="600px">
      <el-form :model="storeFormData" label-width="100px">
        <el-form-item label="酒店名称" required>
          <el-input v-model="storeFormData.hotelName" placeholder="请输入酒店名称" />
        </el-form-item>
        <el-form-item label="门店名称" required>
          <el-input v-model="storeFormData.storeName" placeholder="请输入门店名称" />
        </el-form-item>
        <el-form-item label="门店地址" required>
          <el-input v-model="storeFormData.address" type="textarea" placeholder="请输入门店地址" />
        </el-form-item>
        <el-form-item label="联系电话">
          <el-input v-model="storeFormData.phone" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="负责人">
          <el-input v-model="storeFormData.manager" placeholder="请输入负责人" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="storeFormData.description" type="textarea" placeholder="请输入备注信息" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="storeDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveStore">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { GroupService, StoreService } from '@/api/projectapi'
import api from '@/utils/http'

// 集团数据 - 从API获取
const groupData = ref([])
// 选中的集团
const selectedGroup = ref<any>(null)
// 当前激活的标签页
const activeTab = ref('stores')

// 对话框配置
const dialogVisible = ref(false)
const dialogTitle = ref('新增集团')
const formData = reactive<any>({
  id: '',
  groupName: '',
  description: '',
  leader: '',
  contactPhone: '',
  contactEmail: ''
})

// 门店相关数据
const storeData = ref([])
const selectedStore = ref<any>(null)
const storeDialogVisible = ref(false)
const storeDialogTitle = ref('新增门店')
const storeFormData = reactive<any>({
  id: '',
  hotelName: '',
  storeName: '',
  address: '',
  phone: '',
  manager: '',
  description: ''
})

// 门店分页数据
const storePagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

// 选择集团
const selectGroup = (group: any) => {
  selectedGroup.value = group
  // 切换到门店标签时，加载对应门店数据
  if (activeTab.value === 'stores') {
    loadStoreList()
  }
}

// 选择门店
const selectStore = (store: any) => {
  selectedStore.value = store
}

// 加载门店列表
const loadStoreList = async () => {
  if (!selectedGroup.value) return
  
  try {
    const response = await StoreService.getStoreList((selectedGroup.value as any)?.id || '', {
      page: storePagination.current,
      pageSize: storePagination.size
    })
    
    if ((response as any).code === 200) {
      storeData.value = (response as any).data.list || (response as any).data.records || []
      storePagination.total = (response as any).data.total || 0
    }
  } catch (error) {
    console.error('加载门店列表失败:', error)
    ElMessage.error('加载门店列表失败')
  }
}

// 加载集团列表（从API获取）
const loadGroupList = async () => {
  try {
    // 使用真实API调用获取数据
    const response = await GroupService.getGroupList({ page: 1, pageSize: 100 })
    if ((response as any).code === 200) {
      // 获取数据并按集团名称字母排序
      const groups = (response as any).data.list || []
      groupData.value = groups.sort((a: any, b: any) => {
        const nameA = (a as any)?.groupName?.toUpperCase() || ''
        const nameB = (b as any)?.groupName?.toUpperCase() || ''
        return nameA.localeCompare(nameB)
      })
      
      // 默认选中第一个集团
      if (groupData.value.length > 0) {
        selectedGroup.value = groupData.value[0]
        // 如果当前是门店标签，加载门店数据
        if (activeTab.value === 'stores') {
          loadStoreList()
        }
      }
    }
    console.log('从API加载集团数据:', groupData.value)
  } catch (error) {
    console.error('加载集团列表失败:', error)
    ElMessage.error('加载集团列表失败')
  }
}

// 新增集团
const handleAddGroup = () => {
  dialogTitle.value = '新增集团'
  formData.id = ''
  formData.groupName = ''
  formData.description = ''
  formData.leader = ''
  formData.contactPhone = ''
  formData.contactEmail = ''
  dialogVisible.value = true
}

// 编辑集团
const handleEditGroup = () => {
  if (!selectedGroup.value) return
  dialogTitle.value = '编辑集团'
  formData.id = (selectedGroup.value as any)?.id || ''
  formData.groupName = (selectedGroup.value as any)?.groupName || ''
  formData.description = (selectedGroup.value as any)?.description || ''
  formData.leader = (selectedGroup.value as any)?.leader || ''
  formData.contactPhone = (selectedGroup.value as any)?.contactPhone || ''
  formData.contactEmail = (selectedGroup.value as any)?.contactEmail || ''
  dialogVisible.value = true
}

// 删除集团
const handleDeleteGroup = async () => {
  if (!selectedGroup.value) {
    ElMessage.warning('请先选择一个集团')
    return
  }
  
  console.log('开始删除集团操作:', selectedGroup.value)
  
  try {
    const confirmResult = await ElMessageBox.confirm(
      '确定要删除该集团吗？', 
      '提示', 
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    console.log('用户确认删除，准备调用API，集团ID:', (selectedGroup.value as any)?.id || '')
    
    // 直接调用API，不使用GroupService封装，以便更好地控制请求配置
    const response = await api.del({
      url: `group/${(selectedGroup.value as any)?.id || ''}`,
      showErrorMessage: false // 禁用自动错误提示，我们自己处理
    })
    
    console.log('API调用返回结果:', response)
    
    // 检查API响应
    if (response && (response as any).code === 200) {
      ElMessage.success('删除成功')
      // 清空选中状态
      selectedGroup.value = null
      // 重新加载集团列表，确保显示最新数据
      loadGroupList()
    } else {
      console.error('删除失败，响应码错误:', response)
      ElMessage.error('删除失败：' + ((response as any)?.message || (response as any)?.msg || '未知错误'))
    }
  } catch (error) {
    // 忽略取消操作，处理其他错误
    if (error !== 'cancel') {
      console.error('删除操作异常:', error)
      console.error('错误详情:', (error as any)?.response || (error as any)?.message || error)
      ElMessage.error('删除失败：' + ((error as any)?.message || '网络错误'))
    } else {
      console.log('用户取消删除操作')
    }
  }
}

// 人员管理相关方法
const handleAddPersonnel = () => {
  if (!selectedGroup.value) {
    ElMessage.warning('请先选择一个集团')
    return
  }
  ElMessage.info('新建人员功能待实现')
}

// 门店管理相关方法
const handleAddStore = () => {
  if (!selectedGroup.value) {
    ElMessage.warning('请先选择一个集团')
    return
  }
  
  storeDialogTitle.value = '新增门店'
  storeFormData.id = ''
  storeFormData.hotelName = ''
  storeFormData.storeName = ''
  storeFormData.address = ''
  storeFormData.phone = ''
  storeFormData.manager = ''
  storeFormData.description = ''
  storeDialogVisible.value = true
}

const handleEditStore = () => {
  if (!selectedGroup.value || !selectedStore.value) {
    ElMessage.warning('请先选择一个门店')
    return
  }
  
  storeDialogTitle.value = '编辑门店'
  storeFormData.id = (selectedStore.value as any)?.id || ''
  storeFormData.hotelName = (selectedStore.value as any)?.hotelName || ''
  storeFormData.storeName = (selectedStore.value as any)?.storeName || ''
  storeFormData.address = (selectedStore.value as any)?.address || ''
  storeFormData.phone = (selectedStore.value as any)?.phone || ''
  storeFormData.manager = (selectedStore.value as any)?.manager || ''
  storeFormData.description = (selectedStore.value as any)?.description || ''
  storeDialogVisible.value = true
}

const handleDeleteStore = async () => {
  if (!selectedGroup.value || !selectedStore.value) {
    ElMessage.warning('请先选择一个门店')
    return
  }
  
  try {
    const confirmResult = await ElMessageBox.confirm(
      '确定要删除该门店吗？', 
      '提示', 
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await StoreService.deleteStore((selectedStore.value as any)?.id || 0)
    
    if ((response as any).code === 200) {
      ElMessage.success('删除成功')
      selectedStore.value = null
      loadStoreList()
    } else {
      ElMessage.error('删除失败：' + ((response as any)?.message || (response as any)?.msg || '未知错误'))
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除操作异常:', error)
      ElMessage.error('删除失败：' + ((error as any)?.message || '网络错误'))
    }
  }
}

// 保存门店信息
const handleSaveStore = async () => {
  if (!storeFormData.hotelName) {
    ElMessage.error('请输入酒店名称')
    return
  }
  
  if (!storeFormData.storeName) {
    ElMessage.error('请输入门店名称')
    return
  }
  
  if (!storeFormData.address) {
    ElMessage.error('请输入门店地址')
    return
  }
  
  try {
    let response
    if (storeFormData.id) {
      // 更新门店
      response = await StoreService.updateStore(storeFormData.id as unknown as number, {
        hotelName: storeFormData.hotelName,
        storeName: storeFormData.storeName,
        address: storeFormData.address,
        phone: storeFormData.phone,
        manager: storeFormData.manager,
        description: storeFormData.description
      })
    } else {
      // 新增门店
      response = await StoreService.createStore((selectedGroup.value as any)?.id || 0, {
        hotelName: storeFormData.hotelName,
        storeName: storeFormData.storeName,
        address: storeFormData.address,
        phone: storeFormData.phone,
        manager: storeFormData.manager,
        description: storeFormData.description
      })
    }
    
    if ((response as any).code === 200) {
      ElMessage.success(storeFormData.id ? '编辑成功' : '新增成功')
      storeDialogVisible.value = false
      loadStoreList()
    }
  } catch (error) {
    console.error('保存失败:', error)
    ElMessage.error('保存失败')
  }
}

// 标签页切换处理
const handleTabChange = (tab: any) => {
  activeTab.value = tab
  if (tab === 'stores' && selectedGroup.value) {
    loadStoreList()
  }
}

// 运营管理相关方法
const handleAddOperation = () => {
  if (!selectedGroup.value) {
    ElMessage.warning('请先选择一个集团')
    return
  }
  ElMessage.info('新建运营功能待实现')
}

const handleDeleteOperation = () => {
  if (!selectedGroup.value) {
    ElMessage.warning('请先选择一个集团')
    return
  }
  ElMessage.info('删除运营功能待实现')
}

// 保存集团信息
const handleSave = async () => {
  if (!formData.groupName) {
    ElMessage.error('请输入集团名称')
    return
  }
  
  try {
    let response
    if (formData.id) {
      // 确保与API参数结构匹配
      response = await GroupService.updateGroup(formData.id as unknown as number, {
        groupName: formData.groupName,
        description: formData.description,
        leader: formData.leader,
        // 可选字段，如果表单中没有可以不传递
        contactPhone: formData.contactPhone,
        contactEmail: formData.contactEmail
      })
    } else {
      // 创建时确保提供所有必需字段
      response = await GroupService.createGroup({
        groupName: formData.groupName,
        description: formData.description || '',
        leader: formData.leader || '',
        contactPhone: formData.contactPhone || '',
        contactEmail: formData.contactEmail || ''
      })
    }
    
    if ((response as any).code === 200) {
      ElMessage.success(formData.id ? '编辑成功' : '新增成功')
      dialogVisible.value = false
      loadGroupList()
    }
  } catch (error) {
    console.error('保存失败:', error)
    ElMessage.error('保存失败')
  }
}

// 组件挂载时加载数据
onMounted(() => {
  loadGroupList()
  
  // 监听标签页切换
  // 注意：在实际使用中，可能需要通过组件的watch或事件来监听activeTab的变化
})
</script>

<style scoped>
.group-list-container {
  width: 100%;
  min-height: 100%;
  padding: 20px;
  box-sizing: border-box;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
  overflow-x: hidden;
}

.layout-wrapper {
  display: flex;
  min-height: 600px;
  max-height: 90vh;
  margin-bottom: 20px;
  gap: 20px;
  overflow: hidden;
}

.sidebar {
  width: 250px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  background-color: #ffffff;
  display: flex;
  flex-direction: column;
  transition: all 0.3s ease;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.sidebar:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.sidebar-top {
  padding: 16px 16px 8px 16px;
  border-bottom: 1px solid #ebeef5;
}

.sidebar-top h3 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.sidebar-actions {
  padding: 8px 16px 16px 16px;
  display: flex;
  gap: 8px;
  border-bottom: 1px solid #ebeef5;
}

.sidebar-actions .el-button {
  font-size: 12px;
  padding: 6px 12px;
}

.group-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px 0;
}

/* 滚动条样式 */
.group-list::-webkit-scrollbar {
  width: 6px;
}

.group-list::-webkit-scrollbar-track {
  background: #f1f1f1;
}

.group-list::-webkit-scrollbar-thumb {
  background: #c0c4cc;
  border-radius: 3px;
}

.group-list::-webkit-scrollbar-thumb:hover {
  background: #909399;
}

.group-item {
  padding: 12px 16px;
  cursor: pointer;
  font-size: 14px;
  border-left: 3px solid transparent;
  transition: all 0.2s ease;
  color: #606266;
}

.group-item:hover {
  background-color: #f5f7fa;
  color: #409eff;
}

.group-item.active {
  background-color: #ecf5ff;
  border-left-color: #409eff;
  color: #409eff;
  font-weight: 500;
}

.content {
  flex: 1;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  background-color: #ffffff;
  display: flex;
  flex-direction: column;
  transition: all 0.3s ease;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.content:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.nav-tabs {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.nav-tabs .el-tabs__header {
  margin: 0;
  border-bottom: 1px solid #ebeef5;
}

.tab-content {
  padding: 20px;
  flex: 1;
}

/* 调整门店管理区域的内边距 */
.tab-content {
  padding: 20px;
}

.tab-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.tab-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 500;
  color: #303133;
}

.tab-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
  padding: 0 10px;
}

.table-wrapper {
  flex: 1;
  min-height: 300px;
  overflow-x: auto;
  overflow-y: auto;
  max-width: 100%;
  box-sizing: border-box;
}

.tab-body .el-table {
  width: 100%;
  box-sizing: border-box;
}

/* 确保表格行选中效果正常显示 */
.el-table__row.current-row {
  background-color: #ecf5ff !important;
}

.el-table__row.current-row:hover {
  background-color: #e6f4ff !important;
}

/* 增强选中行样式的优先级 */
.el-table :deep(.el-table__row.current-row) {
  background-color: #ecf5ff !important;
}

.el-table :deep(.el-table__row.current-row:hover) {
  background-color: #e6f4ff !important;
}

.pagination-container {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

.selected-row {
  background-color: #ecf5ff;
}

.selected-row:hover {
  background-color: #e6f4ff;
}

.empty-content {
  padding: 40px;
  text-align: center;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 100%;
}

/* 响应式设计 */
@media screen and (max-width: 1024px) {
  .sidebar {
    width: 200px;
  }
}

@media screen and (max-width: 768px) {
  .layout-wrapper {
    flex-direction: column;
    min-height: auto;
    max-height: none;
    height: auto;
  }
  
  .sidebar {
    width: 100%;
    margin-bottom: 20px;
  }
  
  .content {
    margin-left: 0;
  }
  
  .table-wrapper {
    min-height: 200px;
  }
}

/* 处理浏览器缩放时的布局问题 */
@media screen and (max-width: 1200px) {
  .group-list-container {
    padding: 10px;
  }
  
  .layout-wrapper {
    gap: 10px;
  }
  
  .tab-content {
    padding: 15px;
  }
  
  .tab-header h3 {
    font-size: 16px;
  }
}

@media screen and (max-width: 1100px) {
  .content {
    min-width: 0;
  }
  
  .tab-header {
    flex-wrap: wrap;
    gap: 10px;
  }
  
  .tab-header .el-button {
    font-size: 12px;
    padding: 4px 8px;
  }
}

@media screen and (max-width: 900px) {
  .sidebar {
    width: 180px;
  }
  
  .layout-wrapper {
    gap: 8px;
  }
  
  .tab-content {
    padding: 10px;
  }
  
  .tab-body {
    padding: 0 5px;
  }
}
</style>