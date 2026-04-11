<!-- 用户管理 -->
<template>
  <div class="user-page art-full-height">
    <!-- 工具栏 -->
    <ElCard class="art-table-card" shadow="never">
      <!-- 表格头部 -->
      <div class="table-header">
        <div class="left">
          <ElButton type="primary" @click="showDialog('add')">新增用户</ElButton>
          <ElButton @click="manualRefresh">刷新数据</ElButton>
        </div>
      </div>

      <!-- 表格 -->
      <ElTable
        v-model:data="tableData"
        v-model:loading="loading"
        stripe
        border
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <ElTableColumn type="selection" width="55" />
        <ElTableColumn type="index" label="序号" width="60" />
        <ElTableColumn prop="userName" label="账号" />
        <ElTableColumn prop="realName" label="姓名" />
        <ElTableColumn prop="userGender" label="性别" />
        <ElTableColumn prop="userPhone" label="手机号" />
        <ElTableColumn prop="status" label="状态" :formatter="formatStatus" />
        <ElTableColumn prop="roles" label="权限" :formatter="formatRoles" />
        <ElTableColumn prop="createTime" label="创建时间" />
        <ElTableColumn label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <ElButton type="primary" link @click="showDialog('edit', row)">编辑</ElButton>
            <ElButton 
              :type="row.status === '启用' ? 'warning' : 'success'" 
              link 
              @click="toggleUserStatus(row)"
            >
              {{ row.status === '启用' ? '禁用' : '启用' }}
            </ElButton>
            <ElButton type="danger" link @click="deleteUser(row)">删除</ElButton>
          </template>
        </ElTableColumn>
      </ElTable>

      <!-- 用户弹窗 -->
      <ElDialog
        v-model="dialogVisible"
        :title="dialogTitle"
        width="600px"
        :before-close="handleClose"
      >
        <ElForm v-model="formData" :rules="rules" ref="formRef" label-width="120px">
          <ElFormItem label="账号" prop="userName">
            <ElInput v-model="formData.userName" placeholder="请输入登录账号" />
          </ElFormItem>
          <ElFormItem label="姓名" prop="realName">
            <ElInput v-model="formData.realName" placeholder="请输入姓名" />
          </ElFormItem>
          <ElFormItem label="性别" prop="userGender">
            <ElRadioGroup v-model="formData.userGender">
              <ElRadio label="男">男</ElRadio>
              <ElRadio label="女">女</ElRadio>
            </ElRadioGroup>
          </ElFormItem>
          <ElFormItem label="手机号" prop="userPhone">
            <ElInput v-model="formData.userPhone" placeholder="请输入手机号" />
          </ElFormItem>
          <ElFormItem label="状态" prop="status">
            <ElSelect v-model="formData.status" placeholder="请选择状态">
              <ElOption label="启用" value="1" />
              <ElOption label="禁用" value="0" />
            </ElSelect>
          </ElFormItem>
          <ElFormItem>
            <ElButton type="primary" @click="handleSubmit">提交</ElButton>
            <ElButton @click="handleClose">取消</ElButton>
          </ElFormItem>
        </ElForm>
      </ElDialog>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance } from 'element-plus'
// 确保正确导入UserService
import { UserService } from '@/api/usersApi'

type UserFormType = 'add' | 'edit'

// 表格数据
const tableData = ref<any[]>([])
const loading = ref(false)

// 弹窗相关
const dialogVisible = ref(false)
const dialogType = ref<UserFormType>('add')
const formData = reactive({
  userName: '',
  realName: '',
  userGender: '',
  userPhone: '',
  status: '',
  id: undefined
})
const formRef = ref<FormInstance>()

// 表单验证规则
const rules = {
  userName: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  realName: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  userGender: [{ required: true, message: '请选择性别', trigger: 'change' }],
  userPhone: [{ required: true, message: '请输入手机号', trigger: 'blur' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
}

// 格式化状态显示
const formatStatus = (row: any) => {
  // 支持新的状态格式（禁用/启用）和旧的状态格式（在线/离线/异常/注销）
  if (row.status === '启用' || row.status === '禁用') {
    return row.status
  }
  const statusMap: Record<string, string> = {
    '1': '在线',
    '2': '离线',
    '3': '异常',
    '4': '注销'
  }
  return statusMap[row.status as string] || '未知'
}

// 格式化权限显示
const formatRoles = (row: any) => {
  const roleMap: Record<string, string> = {
    'R_SUPER': '超级管理员',
    'R_ADMIN': '管理员',
    'R_RECEPTION': '前台接待'
  }
  return roleMap[row.roles] || row.roles || '未设置权限'
}

// 从后端获取用户列表数据
const fetchUserList = async () => {
  loading.value = true
  try {
    // 使用分页参数获取用户列表
    const params = {
      pageNum: 1,
      pageSize: 10,
      // 可以根据需要添加搜索条件
    }
    const response = await UserService.getUserList(params)
    
    console.log('后端返回的原始数据:', response)
    
    // 处理不同的数据格式
    let userList: any[] = []
    
    if (response.data && response.data.list) {
      userList = response.data.list
    } else if (Array.isArray(response.data)) {
      userList = response.data
    } else if (Array.isArray(response)) {
      userList = response
    } else {
      userList = []
    }
    
    // 根据后端实际字段结构适配数据
    tableData.value = userList.map((user) => ({
      id: user.id || Date.now(),
      userName: user.username || '未知账号',
      realName: user.nickname || '未设置姓名', // 使用nickname作为用户显示名称
      userGender: user.gender || user.userGender || '未知', // 新增性别字段映射
      userPhone: user.phone || user.userPhone || '未知', // 新增手机号字段映射
      status: user.status === 0 ? '禁用' : user.status === 1 ? '启用' : '启用', // 默认为启用状态
      roles: user.roles, // 保留原始权限信息
      createTime: user.createdAt ? formatDateTime(user.createdAt) : '未知时间'
    }))
    
    console.log('处理后的数据:', tableData.value)
  } catch (error) {
    console.error('获取用户列表失败:', error)
    ElMessage.error('获取用户列表失败，请稍后重试')
    tableData.value = []
  } finally {
    loading.value = false
  }
}

// 获取弹窗标题
const dialogTitle = computed(() => {
  return dialogType.value === 'add' ? '新增用户' : '编辑用户'
})

// 显示弹窗
const showDialog = (type: UserFormType, row?: any) => {
  dialogType.value = type
  // 清空表单数据
  Object.keys(formData).forEach(key => {
    (formData as any)[key] = ''
  })
  
  if (type === 'edit' && row) {
    Object.assign(formData, row)
    // 确保状态字段值与下拉选项匹配
    if (row.status === '启用' || row.status === '禁用') {
      formData.status = row.status === '启用' ? '1' : '0'
    }
  }
  dialogVisible.value = true
}

// 关闭弹窗
const handleClose = () => {
  dialogVisible.value = false
  if (formRef.value) {
    formRef.value.resetFields()
  }
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    
    // 准备API请求参数
    const requestData = {
      username: formData.userName,
      nickname: formData.realName,
      gender: formData.userGender,
      phone: formData.userPhone,
      roles: 'R_ADMIN', // 默认权限
      // 状态字段暂时不需要提交，因为后端没有status字段
    }
    
    // 对于新增用户，需要添加密码
    if (dialogType.value === 'add') {
      // 为演示目的，设置默认密码
      (requestData as any).password = '123456'
      
      // 调用创建用户API
      const response = await UserService.createUser(requestData)
      console.log('创建用户响应:', response)
      
      ElMessage.success('新增成功')
    } else {
      // 调用更新用户API
      const response = await UserService.updateUser(formData.id as unknown as number, requestData)
      console.log('更新用户响应:', response)
      
      ElMessage.success('编辑成功')
    }
    
    // 重新获取用户列表以显示最新数据
    fetchUserList()
    handleClose()
  } catch (error: any) {
    console.error(`${dialogType.value === 'add' ? '新增' : '编辑'}用户失败:`, error)
    ElMessage.error(error.message || '操作失败，请稍后重试')
  }
}

// 切换用户状态（禁用/启用）
const toggleUserStatus = async (row: any) => {
  try {
    const newStatus = row.status === '启用' ? '禁用' : '启用'
    const actionName = newStatus === '启用' ? '启用' : '禁用'
    
    await ElMessageBox.confirm(
      `确定要${actionName}用户「${row.realName || row.userName}」吗？`,
      `${actionName}确认`,
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    // 调用切换状态API（由于后端没有实际的status字段，这里先注释掉）
    // const response = await UserService.toggleUserStatus(row.id, newStatus === '启用')
    // console.log('切换状态响应:', response)
    
    // 由于后端没有status字段，暂时只在前端显示状态变化
    const index = tableData.value.findIndex(item => item.id === row.id)
    if (index > -1) {
      tableData.value[index] = {
        ...tableData.value[index],
        status: newStatus
      }
    }
    
    ElMessage.success(`${actionName}成功`)
  } catch (error: any) {
    // 用户取消操作不显示错误
    if (error !== 'cancel') {
      console.error(`切换用户状态失败:`, error)
      ElMessage.error(error.message || '操作失败，请稍后重试')
    }
  }
}

// 删除用户
const deleteUser = async (row: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除用户「${row.realName || row.userName}」吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    // 调用删除用户API
    const response = await UserService.deleteUser(row.id)
    console.log('删除用户响应:', response)
    
    // 从本地数据中移除
    const index = tableData.value.findIndex(item => item.id === row.id)
    if (index > -1) {
      tableData.value.splice(index, 1)
    }
    
    ElMessage.success('删除成功')
  } catch (error: any) {
    // 用户取消操作不显示错误
    if (error !== 'cancel') {
      console.error('删除用户失败:', error)
      ElMessage.error(error.message || '删除失败，请稍后重试')
    }
  }
}

// 处理选择变化
const handleSelectionChange = (selection: any[]) => {
  console.log('选中的用户:', selection)
}

// 手动刷新数据
const manualRefresh = () => {
  fetchUserList()
}

// 页面挂载时加载数据
onMounted(() => {
  fetchUserList()
})

// 格式化日期时间为年月日时分秒
const formatDateTime = (dateString: string | Date) => {
  const date = new Date(dateString)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}

// 计算属性
import { computed } from 'vue'
</script>

<style lang="scss" scoped>
.user-page {
  padding: 16px;
  height: 100vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  
  .art-table-card {
    flex: 1;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  
  .art-table-card :deep(.el-card__body) {
    padding: 0;
    height: 100%;
    display: flex;
    flex-direction: column;
  }
  
  .table-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px;
    border-bottom: 1px solid #ebeef5;
    
    .left {
      display: flex;
      gap: 10px;
    }
  }
}
</style>
