<template>
  <div class="project-list">
    <div class="container">
      <div class="header">
        <h2>项目列表</h2>
        <el-button type="primary" @click="handleAddProject">新增项目</el-button>
      </div>
      
      <div class="search-form">
        <el-form :inline="true" :model="searchForm" class="demo-form-inline">
          <el-form-item label="项目名称">
            <el-input v-model="searchForm.projectName" placeholder="请输入项目名称" />
          </el-form-item>
          <el-form-item label="项目状态">
            <el-select v-model="searchForm.status" placeholder="请选择状态">
              <el-option label="全部" value="" />
              <el-option label="进行中" value="active" />
              <el-option label="已完成" value="completed" />
              <el-option label="已暂停" value="paused" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>
      
      <div class="table-container">
        <el-table :data="projectData" style="width: 100%">
          <el-table-column prop="id" label="项目ID" width="80" />
          <el-table-column prop="projectName" label="项目名称" />
          <el-table-column prop="description" label="项目描述" />
          <el-table-column prop="startDate" label="开始日期" />
          <el-table-column prop="endDate" label="结束日期" />
          <el-table-column prop="status" label="项目状态" />
          <el-table-column prop="createdBy" label="创建人" />
          <el-table-column prop="createdAt" label="创建时间" />
          <el-table-column label="操作" width="150">
            <template #default="scope">
              <el-button type="primary" size="small" @click="handleEditProject(scope.row)">编辑</el-button>
              <el-button type="danger" size="small" @click="handleDeleteProject(scope.row.id)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        
        <div class="pagination">
          <el-pagination
            v-model:current-page="pagination.current"
            v-model:page-size="pagination.size"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            :total="pagination.total"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>
    </div>
    
    <!-- 新增/编辑项目对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
      <el-form :model="formData" label-width="100px">
        <el-form-item label="项目名称" prop="projectName">
          <el-input v-model="formData.projectName" placeholder="请输入项目名称" />
        </el-form-item>
        <el-form-item label="项目描述" prop="description">
          <el-input v-model="formData.description" type="textarea" placeholder="请输入项目描述" />
        </el-form-item>
        <el-form-item label="开始日期" prop="startDate">
          <el-date-picker v-model="formData.startDate" type="date" placeholder="请选择开始日期" />
        </el-form-item>
        <el-form-item label="结束日期" prop="endDate">
          <el-date-picker v-model="formData.endDate" type="date" placeholder="请选择结束日期" />
        </el-form-item>
        <el-form-item label="项目状态" prop="status">
          <el-select v-model="formData.status" placeholder="请选择项目状态">
            <el-option label="进行中" value="active" />
            <el-option label="已完成" value="completed" />
            <el-option label="已暂停" value="paused" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSave">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ProjectService } from '@/api/projectapi'

// 搜索表单
const searchForm = reactive({
  projectName: '',
  status: ''
})

// 分页配置
const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

// 项目数据
const projectData = ref([])

// 对话框配置
const dialogVisible = ref(false)
const dialogTitle = ref('新增项目')
const formData = reactive({
  id: '',
  projectName: '',
  description: '',
  startDate: '',
  endDate: '',
  status: 'active'
})

// 处理查询
const handleSearch = async () => {
  try {
    const response = await ProjectService.getProjectList({
      page: pagination.current,
      pageSize: pagination.size,
      projectName: searchForm.projectName,
      status: searchForm.status
    })
    
    if ((response as any).code === 200) {
      projectData.value = (response as any).data.list
      pagination.total = (response as any).data.total
      ElMessage.success('查询成功')
    } else {
      ElMessage.error((response as any).msg || '查询失败')
    }
  } catch (error) {
    console.error('查询项目列表失败:', error)
    ElMessage.error('网络错误，请稍后重试')
  }
}

// 处理重置
const handleReset = () => {
  searchForm.projectName = ''
  searchForm.status = ''
}

// 处理分页大小变化
const handleSizeChange = (size: number) => {
  pagination.size = size
  handleSearch()
}

// 处理当前页变化
const handleCurrentChange = (current: number) => {
  pagination.current = current
  handleSearch()
}

// 处理新增项目
const handleAddProject = () => {
  dialogTitle.value = '新增项目'
  formData.id = ''
  formData.projectName = ''
  formData.description = ''
  formData.startDate = ''
  formData.endDate = ''
  formData.status = 'active'
  dialogVisible.value = true
}

// 处理编辑项目
const handleEditProject = (row: any) => {
  dialogTitle.value = '编辑项目'
  Object.assign(formData, row)
  dialogVisible.value = true
}

// 处理删除项目
const handleDeleteProject = async (id: number) => {
  try {
    await ElMessageBox.confirm('确定要删除该项目吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const response = await ProjectService.deleteProject(id)
    if ((response as any).code === 200) {
      ElMessage.success('删除成功')
      handleSearch()
    } else {
      ElMessage.error((response as any).msg || '删除失败')
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('删除项目失败:', error)
      ElMessage.error(error.msg || '网络错误，请稍后重试')
    }
  }
}

// 处理保存
const handleSave = async () => {
  try {
    let response
    if (formData.id) {
      // 更新项目
      response = await ProjectService.updateProject(formData.id as unknown as number, {
        projectName: formData.projectName,
        description: formData.description,
        startDate: formData.startDate,
        endDate: formData.endDate,
        status: formData.status
      })
    } else {
      // 新增项目
      response = await ProjectService.createProject({
        projectName: formData.projectName,
        description: formData.description,
        startDate: formData.startDate,
        endDate: formData.endDate,
        status: formData.status
      })
    }
    
    if ((response as any).code === 200) {
      ElMessage.success(formData.id ? '更新成功' : '新增成功')
      dialogVisible.value = false
      handleSearch()
    } else {
      ElMessage.error((response as any).msg || (formData.id ? '更新失败' : '新增失败'))
    }
  } catch (error) {
    console.error('保存项目失败:', error)
    ElMessage.error('网络错误，请稍后重试')
  }
}

// 页面加载时获取数据
onMounted(() => {
  handleSearch()
})
</script>

<style scoped>
.project-list {
  padding: 20px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.header h2 {
  margin: 0;
}

.search-form {
  background: #f5f7fa;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.table-container {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
}

.pagination {
  margin-top: 20px;
  text-align: right;
}
</style>
