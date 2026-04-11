<template>
  <div class="smart-device-page">
    <div class="page-header">
      <h1>智能设备管理</h1>
      <p>管理系统中的所有智能设备</p>
    </div>
    
    <div class="page-content">
      <div class="device-management-section">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>设备列表</span>
              <el-button type="primary" size="small" @click="handleAddDevice">
                <el-icon><Plus /></el-icon>新增设备
              </el-button>
            </div>
          </template>
          
          <div class="search-container">
            <el-input v-model="searchKeyword" placeholder="搜索设备名称或ID" prefix-icon="Search" />
            <el-button type="primary" size="small" @click="handleSearch">搜索</el-button>
          </div>
          
          <el-table v-loading="loading" :data="deviceList">
            <el-table-column prop="id" label="设备ID" width="120" />
            <el-table-column prop="name" label="设备名称" />
            <el-table-column prop="type" label="设备类型" width="120" />
            <el-table-column prop="status" label="设备状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.status === 'online' ? 'success' : 'danger'">
                  {{ row.status === 'online' ? '在线' : '离线' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="lastActiveTime" label="最后活动时间" width="180" />
            <el-table-column prop="location" label="设备位置" />
            <el-table-column label="操作" width="180" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" size="small" @click="handleEditDevice(row)">编辑</el-button>
                <el-button type="danger" size="small" @click="handleDeleteDevice(row.id)">删除</el-button>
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
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElCard, ElButton, ElInput, ElTable, ElTableColumn, ElTag, ElPagination } from 'element-plus'
import { Search, Plus } from '@element-plus/icons-vue'
import type { DeviceType } from './types'

// 模拟数据
const deviceList = ref<DeviceType[]>([])
const loading = ref(false)
const searchKeyword = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 模拟获取设备列表
const getDeviceList = async () => {
  loading.value = true
  try {
    // 这里应该是实际的API调用
    // 模拟API延迟
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // 模拟数据
    deviceList.value = Array.from({ length: 20 }, (_, index) => ({
      id: `DEV-${1000 + index}`,
      name: `智能设备${index + 1}`,
      type: ['温湿度传感器', '门禁设备', '照明设备', '空调控制器'][index % 4],
      status: index % 5 === 0 ? 'offline' : 'online',
      lastActiveTime: new Date(Date.now() - Math.random() * 86400000 * 7).toLocaleString('zh-CN'),
      location: `楼层${Math.floor(index / 10) + 1} - 房间${(index % 10) + 1}`
    }))
    
    total.value = 200
  } catch (error) {
    console.error('获取设备列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 搜索设备
const handleSearch = () => {
  currentPage.value = 1
  getDeviceList()
}

// 新增设备
const handleAddDevice = () => {
  // 这里应该是打开新增设备的模态框
  console.log('新增设备')
}

// 编辑设备
const handleEditDevice = (device: DeviceType) => {
  // 这里应该是打开编辑设备的模态框
  console.log('编辑设备:', device)
}

// 删除设备
const handleDeleteDevice = (deviceId: string) => {
  // 这里应该是确认删除并调用API
  console.log('删除设备:', deviceId)
}

// 分页大小变化
const handleSizeChange = (size: number) => {
  pageSize.value = size
  getDeviceList()
}

// 当前页变化
const handleCurrentChange = (current: number) => {
  currentPage.value = current
  getDeviceList()
}

// 页面加载时获取数据
onMounted(() => {
  getDeviceList()
})
</script>

<style lang="scss" scoped>
.smart-device-page {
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
    .device-management-section {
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
        
        .el-input {
          width: 300px;
        }
      }
      
      .pagination-container {
        margin-top: 16px;
        display: flex;
        justify-content: flex-end;
      }
    }
  }
}
</style>