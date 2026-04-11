<template>
  <div class="firmware-management-page">
    <div class="page-header">
      <h1>固件管理</h1>
      <p>管理系统中所有设备的固件版本</p>
    </div>
    
    <div class="page-content">
      <div class="firmware-management-section">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>固件列表</span>
              <el-button type="primary" size="small" @click="handleUploadFirmware">
                <el-icon><Upload /></el-icon>上传固件
              </el-button>
            </div>
          </template>
          
          <div class="search-container">
            <el-select v-model="deviceTypeFilter" placeholder="选择设备类型" style="width: 150px; margin-right: 12px;">
              <el-option label="所有类型" value="" />
              <el-option label="温湿度传感器" value="温湿度传感器" />
              <el-option label="门禁设备" value="门禁设备" />
              <el-option label="照明设备" value="照明设备" />
              <el-option label="空调控制器" value="空调控制器" />
            </el-select>
            <el-input v-model="searchKeyword" placeholder="搜索固件版本或描述" prefix-icon="Search" style="width: 250px;" />
            <el-button type="primary" size="small" @click="handleSearch">搜索</el-button>
          </div>
          
          <el-table v-loading="loading" :data="firmwareList">
            <el-table-column prop="id" label="固件ID" width="120" />
            <el-table-column prop="version" label="固件版本" width="150" />
            <el-table-column prop="deviceType" label="适用设备类型" width="150" />
            <el-table-column prop="description" label="固件描述" />
            <el-table-column prop="uploadTime" label="上传时间" width="180" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.status === 'active' ? 'success' : 'warning'">
                  {{ row.status === 'active' ? '活跃' : '测试中' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="200" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" size="small" @click="handleDeployFirmware(row.id)">部署</el-button>
                <el-button type="info" size="small" @click="handleViewDetails(row.id)">详情</el-button>
                <el-button type="danger" size="small" @click="handleDeleteFirmware(row.id)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
          
          <div class="pagination-container">
            <el-pagination
              v-model:current-page="currentPage"
              v-model:page-size="pageSize"
              :page-sizes="[10, 20, 50, 100]"
              layout="total, sizes, prev, pager, next, jumper"
              :total="total"
              @size-change="handleSizeChange"
              @current-change="handleCurrentChange"
            />
          </div>
        </el-card>
        
        <el-card class="mt-4">
          <template #header>
            <div class="card-header">
              <span>固件部署任务</span>
            </div>
          </template>
          
          <el-table v-loading="taskLoading" :data="deploymentTasks">
            <el-table-column prop="taskId" label="任务ID" width="150" />
            <el-table-column prop="firmwareVersion" label="固件版本" width="150" />
            <el-table-column prop="deviceCount" label="设备数量" width="100" />
            <el-table-column prop="progress" label="进度" width="180">
              <template #default="{ row }">
                <el-progress :percentage="row.progress" />
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getTaskStatusTagType(row.status)">{{ row.status }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="创建时间" width="180" />
            <el-table-column label="操作" width="100" fixed="right">
              <template #default="{ row }">
                <el-button type="text" size="small" @click="handleViewTaskDetails(row.taskId)">查看</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElCard, ElButton, ElInput, ElTable, ElTableColumn, ElTag, ElPagination, ElProgress, ElSelect, ElOption } from 'element-plus'
import { Search, Upload } from '@element-plus/icons-vue'
import type { FirmwareType, DeploymentTaskType } from './types'

// 模拟数据
const firmwareList = ref<FirmwareType[]>([])
const deploymentTasks = ref<DeploymentTaskType[]>([])
const loading = ref(false)
const taskLoading = ref(false)
const searchKeyword = ref('')
const deviceTypeFilter = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 获取任务状态标签类型
const getTaskStatusTagType = (status: string) => {
  switch (status) {
    case '进行中':
      return 'primary'
    case '已完成':
      return 'success'
    case '已失败':
      return 'danger'
    case '已暂停':
      return 'warning'
    default:
      return 'info'
  }
}

// 模拟获取固件列表
const getFirmwareList = async () => {
  loading.value = true
  try {
    // 这里应该是实际的API调用
    // 模拟API延迟
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // 模拟数据
    firmwareList.value = Array.from({ length: 15 }, (_, index) => ({
      id: `FIRM-${1000 + index}`,
      version: `v${1 + Math.floor(index / 5)}.${index % 5}.${Math.floor(Math.random() * 10)}`,
      deviceType: ['温湿度传感器', '门禁设备', '照明设备', '空调控制器'][index % 4],
      description: `固件版本 ${1 + Math.floor(index / 5)}.${index % 5}，包含性能优化和Bug修复`,
      uploadTime: new Date(Date.now() - Math.random() * 86400000 * 30).toLocaleString('zh-CN'),
      status: index % 3 === 0 ? 'testing' : 'active'
    }))
    
    total.value = 150
  } catch (error) {
    console.error('获取固件列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 模拟获取部署任务
const getDeploymentTasks = async () => {
  taskLoading.value = true
  try {
    // 这里应该是实际的API调用
    // 模拟API延迟
    await new Promise(resolve => setTimeout(resolve, 300))
    
    // 模拟数据
    deploymentTasks.value = Array.from({ length: 8 }, (_, index) => {
      const statuses = ['进行中', '已完成', '已失败', '已暂停']
      const status = statuses[index % 4]
      const progress = status === '进行中' ? Math.floor(Math.random() * 100) : 
                      status === '已完成' ? 100 : 0
                       
      return {
        taskId: `TASK-${1000 + index}`,
        firmwareVersion: `v1.${index}.0`,
        deviceCount: 10 + Math.floor(Math.random() * 90),
        progress,
        status,
        createTime: new Date(Date.now() - Math.random() * 86400000 * 7).toLocaleString('zh-CN')
      }
    })
  } catch (error) {
    console.error('获取部署任务失败:', error)
  } finally {
    taskLoading.value = false
  }
}

// 搜索固件
const handleSearch = () => {
  currentPage.value = 1
  getFirmwareList()
}

// 上传固件
const handleUploadFirmware = () => {
  // 这里应该是打开上传固件的模态框
  console.log('上传固件')
}

// 部署固件
const handleDeployFirmware = (firmwareId: string) => {
  // 这里应该是打开部署固件的模态框
  console.log('部署固件:', firmwareId)
}

// 查看固件详情
const handleViewDetails = (firmwareId: string) => {
  // 这里应该是打开固件详情的模态框或跳转到详情页
  console.log('查看固件详情:', firmwareId)
}

// 删除固件
const handleDeleteFirmware = (firmwareId: string) => {
  // 这里应该是确认删除并调用API
  console.log('删除固件:', firmwareId)
}

// 查看任务详情
const handleViewTaskDetails = (taskId: string) => {
  // 这里应该是打开任务详情的模态框或跳转到详情页
  console.log('查看任务详情:', taskId)
}

// 分页大小变化
const handleSizeChange = (size: number) => {
  pageSize.value = size
  getFirmwareList()
}

// 当前页变化
const handleCurrentChange = (current: number) => {
  currentPage.value = current
  getFirmwareList()
}

// 页面加载时获取数据
onMounted(() => {
  getFirmwareList()
  getDeploymentTasks()
})
</script>

<style lang="scss" scoped>
.firmware-management-page {
  min-height: 100vh;
  background-color: #f5f7fa;
  padding: 20px;
  
  .page-header {
    margin-bottom: 20px;
    
    h1 {
      font-size: 24px;
      margin: 0 0 8px 0;
      color: #1f2937;
    }
    
    p {
      font-size: 14px;
      color: #6b7280;
      margin: 0;
    }
  }
  
  .page-content {
    .firmware-management-section {
      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      
      .search-container {
        margin-bottom: 16px;
        display: flex;
        gap: 12px;
        align-items: center;
      }
      
      .pagination-container {
        margin-top: 16px;
        display: flex;
        justify-content: flex-end;
      }
      
      .mt-4 {
        margin-top: 16px;
      }
    }
  }
}
</style>