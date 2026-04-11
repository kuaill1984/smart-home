<!-- 角色管理 -->
<template>
  <div class="role-page art-full-height">
    <!-- 工具栏 -->
    <ElCard class="art-table-card" shadow="never">
      <!-- 表格头部 -->
      <div class="table-header">
        <div class="left">
          <ElDropdown trigger="click">
            <ElForm>
              <ElRow :gutter="12">
                <ElCol :xs="24" :sm="12" :lg="6">
                  <ElFormItem>
                    <ElInput placeholder="请输入角色名称" v-model="form.roleName"></ElInput>
                  </ElFormItem>
                </ElCol>
                <ElCol :xs="24" :sm="12" :lg="6">
                  <ElFormItem>
                    <ElButton @click="handleNewSearch" v-ripple>搜索</ElButton>
                    <ElButton @click="showDialog('add')" v-ripple>新增角色</ElButton>
                  </ElFormItem>
                </ElCol>
              </ElRow>
            </ElForm>
          </ElDropdown>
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
        <ElTableColumn prop="roleCode" label="角色编码" />
        <ElTableColumn prop="roleName" label="角色名称" />
        <ElTableColumn prop="status" label="状态" :formatter="formatStatus" />
        <ElTableColumn prop="description" label="描述" />
        <ElTableColumn prop="createTime" label="创建时间" />
        <ElTableColumn prop="updateTime" label="更新时间" />
        <ElTableColumn fixed="right" label="操作" width="100px">
          <template #default="scope">
            <ElRow>
              <!-- 可以在 list 中添加 auth 属性来控制按钮的权限, auth 属性值为权限标识 -->
              <ArtButtonMore
                :list="[
                  { key: 'permission', label: '菜单权限' },
                  { key: 'edit', label: '编辑角色' },
                  { key: 'delete', label: '删除角色' }
                ]"
                @click="buttonMoreClick($event, scope.row)"
              />
            </ElRow>
          </template>
        </ElTableColumn>
      </ElTable>

      <!-- 分页 -->
      <div class="pagination-container">
        <ElPagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="pagination.total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>

      <!-- 角色弹窗 -->
      <ElDialog
        v-model="dialogVisible"
        :title="dialogTitle"
        width="600px"
        :before-close="handleClose"
      >
        <ElForm v-model="formData" :rules="rules" ref="formRef" label-width="120px">
          <ElFormItem label="角色编码" prop="roleCode" :disabled="dialogType === 'edit'">
            <ElInput 
              v-model="formData.roleCode" 
              placeholder="请输入角色编码" 
              :disabled="dialogType === 'edit'"
            />
          </ElFormItem>
          <ElFormItem label="角色名称" prop="roleName">
            <ElInput v-model="formData.roleName" placeholder="请输入角色名称" />
          </ElFormItem>
          <ElFormItem label="角色描述" prop="description">
            <ElInput 
              v-model="formData.description" 
              type="textarea" 
              placeholder="请输入角色描述" 
              :rows="3"
            />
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

      <!-- 菜单权限弹窗 -->
       <ElDialog
        v-model="permissionDialog"
        title="菜单权限"
        width="520px"
        align-center
        class="el-dialog-border"
      >
        <ElScrollbar height="70vh">
          <ElTree
            ref="treeRef"
            :data="processedMenuList"
            show-checkbox
            node-key="name"
            :default-expand-all="isExpandAll"
            :default-checked-keys="selectedPermissions"
            :props="defaultProps"
            @check="handleTreeCheck"
          >
            <template #default="{ data }">
              <div style="display: flex; align-items: center">
                <!-- 优先使用data.title，其次是data.label，最后通过defaultProps.label处理 -->
                <span>{{ data.title || data.label || defaultProps.label(data) }}</span>
              </div>
            </template>
          </ElTree>
        </ElScrollbar>
        <template #footer>
          <div class="dialog-footer">
            <ElButton @click="toggleExpandAll">{{ isExpandAll ? '全部收起' : '全部展开' }}</ElButton>
            <ElButton @click="toggleSelectAll" style="margin-left: 8px">{{
              isSelectAll ? '取消全选' : '全部选择'
            }}</ElButton>
            <ElButton type="primary" @click="savePermission">保存</ElButton>
          </div>
        </template>
      </ElDialog>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance } from 'element-plus'
// 确保正确导入RoleService
import { RoleService } from '@/api/roleApi'
// 导入路由配置
import { asyncRoutes } from '@/router/routes/asyncRoutes'
// 导入路由类型
import type { AppRouteRecord } from '@/types/router'
// 导入国际化
import { useI18n } from 'vue-i18n'

type RoleFormType = 'add' | 'edit' | 'menuPermission'

// 表格数据
const tableData = ref<any[]>([])
const loading = ref(false)

// 分页数据
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 搜索表单
const searchForm = reactive({
  roleCode: '',
  roleName: ''
})

// 新增搜索表单
const form = reactive({
  roleName: ''
})

// 处理新搜索表单的搜索功能
const handleNewSearch = () => {
  searchForm.roleName = form.roleName
  pagination.currentPage = 1
  fetchRoleList()
}

// 弹窗相关
const dialogVisible = ref(false)
const dialogType = ref<RoleFormType>('add')
const formData = reactive({
  id: undefined,
  roleCode: '',
  roleName: '',
  description: '',
  status: '1',
  permissions: [] as string[]
})
const formRef = ref<FormInstance>()

// 菜单树数据
const menuTreeData = ref<any[]>([])

// 菜单权限弹窗相关
const permissionDialog = ref(false)
const treeRef = ref<any>()
const isExpandAll = ref(false)
const isSelectAll = ref(false)
const selectedPermissions = ref<string[]>([])
const currentRoleData = ref<any>(null)
const processedMenuList = ref<any[]>([])
const defaultProps = {
  children: 'children',
  label: (data: any) => data.title || data.label || '未命名菜单'
}

// 使用国际化
const { t } = useI18n()

// 构建菜单树数据
  const buildMenuTree = (routes: AppRouteRecord[], parentKey = '') => {
    const result: any[] = []
    
    // 后端权限映射表 - 直接使用路由的name作为权限key，确保与后端一致
    routes.forEach(route => {
      // 跳过隐藏的菜单
      if (route.meta?.isHide) return
      
      // 使用路由name作为权限key，确保与后端权限系统完全匹配
      let permissionKey: string = String(route.name || '')
      
      // 如果没有name，使用路径生成key（这种情况应该避免）
      if (!permissionKey) {
        permissionKey = parentKey ? `${parentKey}-${route.path}` : route.path
        console.warn(`路由没有name属性，使用路径生成key: ${permissionKey}`)
      }
      
      // 处理标题，支持国际化
      let title = route.meta?.title || route.name || '未命名菜单'
      // 如果标题看起来像一个国际化key（包含点），尝试翻译它
      if (typeof title === 'string' && title.includes('.')) {
        try {
          // 使用t函数翻译国际化key
          const translatedTitle = t(title)
          // 如果翻译成功并且不等于原key，则使用翻译后的标题
          if (translatedTitle !== title) {
            title = translatedTitle
          }
        } catch (e) {
          // 如果翻译失败，保持原标题
          console.warn(`Translation failed for key: ${title}`)
        }
      }
      
      // 创建菜单节点，确保name和key属性一致且与后端权限系统匹配
      const menu: any = {
        key: permissionKey,
        name: permissionKey, // 必须与node-key="name"匹配
        title: title,
        children: []
      }
      
      if (route.children && route.children.length > 0) {
        menu.children = buildMenuTree(route.children, permissionKey)
      }
      
      console.log(`构建菜单节点: key=${permissionKey}, title=${String(title)}`)
      result.push(menu)
    })
    
    return result
  }

// 表单验证规则
const rules = {
  roleCode: [
    { required: true, message: '请输入角色编码', trigger: 'blur' },
    { pattern: /^[A-Z0-9_]+$/, message: '角色编码只能包含大写字母、数字和下划线', trigger: 'blur' }
  ],
  roleName: [{ required: true, message: '请输入角色名称', trigger: 'blur' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
}

const buttonMoreClick = (item: any, row: any) => {
    if (item.key === 'permission') {
      showPermissionDialog(row)
    } else if (item.key === 'edit') {
      showDialog('edit', row)
    } else if (item.key === 'delete') {
      deleteRole(row)
    }
  }

// 格式化状态显示
const formatStatus = (row: any) => {
  if (row.status === '启用' || row.status === '禁用') {
    return row.status
  }
  const statusMap: Record<string | number, string> = {
    1: '启用',
    0: '禁用'
  }
  return statusMap[row.status] || '未知'
}

// 格式化权限显示
const formatPermissions = (row: any) => {
  if (!row.permissions) return '未设置权限'
  
  // 权限名称映射 - 添加所有后端定义的权限
  const permissionMap: Record<string, string> = {
    'dashboard': '仪表盘',
    'finance': '财务管理',
    'inventory': '库存管理',
    'production': '生产管理',
    'sales': '销售管理',
    'system': '系统设置',
    'user': '用户管理',
    'role': '角色管理',
    'menu': '菜单管理',
    'analytics': '数据分析',
    'support': '客户支持',
    'group': '集团管理',
    'project': '项目管理',
    'room': '房间管理',
    'log': '日志管理',
    'reception': '前台接待'
  }
  
  // 处理不同的权限格式
  if (typeof row.permissions === 'string') {
    // 如果包含逗号，说明是多个权限
    if (row.permissions.includes(',')) {
      const permissions = row.permissions.split(',').map((p: string) => permissionMap[p] || p)
      return permissions.join('、')
    } else {
      // 单个权限
      return permissionMap[row.permissions] || row.permissions
    }
  } else if (Array.isArray(row.permissions)) {
    const permissions = row.permissions.map((p: string) => permissionMap[p] || p)
    return permissions.join('、')
  }
  
  return '未设置权限'
}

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

// 从后端获取角色列表数据
const fetchRoleList = async () => {
  loading.value = true
  try {
    // 准备请求参数
    const params = {
      page: pagination.currentPage,
      pageSize: pagination.pageSize,
      roleCode: searchForm.roleCode,
      roleName: searchForm.roleName
    }
    
    const response = await RoleService.getRoleList(params)
    
    console.log('后端返回的原始数据:', response)
    
    // 处理响应数据，将response转换为any类型以避免TypeScript报错
    const res = response as any
    if (res.code === 200 && res.data) {
      // 更新表格数据，特别处理permissions字段
      tableData.value = res.data.list.map((role: any) => {
        // 详细记录每个角色的权限数据，帮助调试
        console.log(`角色 ${role.roleName} (${role.roleCode}) 原始权限数据:`, role.permissions)
        
        // 确保permissions字段始终是字符串或数组格式
        let permissions = role.permissions
        if (permissions && typeof permissions !== 'string' && !Array.isArray(permissions)) {
          // 如果权限数据格式异常，尝试转换为字符串
          permissions = String(permissions)
          console.warn(`角色 ${role.roleName} 权限格式异常，已转换:`, permissions)
        }
        
        return {
          id: role.id,
          roleCode: role.roleCode,
          roleName: role.roleName,
          description: role.description,
          permissions: permissions, // 保留原始权限数据格式
          status: role.status,
          createTime: role.createdAt ? formatDateTime(role.createdAt) : '-',
          updateTime: role.updatedAt ? formatDateTime(role.updatedAt) : '-'
        }
      })
      
      // 更新分页信息
      pagination.total = res.data.total || 0
    } else {
      ElMessage.error('获取角色列表失败')
      tableData.value = []
      pagination.total = 0
    }
  } catch (error) {
    console.error('获取角色列表失败:', error)
    ElMessage.error('获取角色列表失败，请稍后重试')
    tableData.value = []
    pagination.total = 0
  } finally {
    loading.value = false
  }
}

// 获取弹窗标题
const dialogTitle = computed(() => {
  switch (dialogType.value) {
    case 'add':
      return '新增角色'
    case 'edit':
      return '编辑角色'
    case 'menuPermission':
      return '菜单权限设置'
    default:
      return '角色管理'
  }
})

// 显示弹窗
const showDialog = (type: RoleFormType, row?: any) => {
  dialogType.value = type
  
  // 清空表单数据
  Object.keys(formData).forEach(key => {
    (formData as any)[key] = 
      key === 'permissions' ? [] : 
      key === 'status' ? '1' : ''
  })
  
  if (row) {
    // 复制基本信息
    formData.id = row.id
    formData.roleCode = row.roleCode
    formData.roleName = row.roleName
    
    // 解析权限数据
    if (row.permissions) {
      if (typeof row.permissions === 'string') {
        formData.permissions = row.permissions.includes(',')
          ? row.permissions.split(',')
          : [row.permissions]
      } else if (Array.isArray(row.permissions)) {
        formData.permissions = [...row.permissions]
      }
    }
    
    // 编辑时需要额外设置的字段
    if (type === 'edit') {
      formData.description = row.description || ''
      formData.status = String(row.status)
    }
    
    // 菜单权限设置时，显示专门的权限弹窗
    if (type === 'menuPermission') {
      showPermissionDialog(row)
      return // 不显示普通弹窗
    }
  }
  
  dialogVisible.value = true
}

// 显示权限弹窗
  const showPermissionDialog = async (row: any) => {
    currentRoleData.value = { ...row }
    
    // 重置状态
    isExpandAll.value = false
    isSelectAll.value = false
    
    // 记录原始角色权限数据
    console.log('原始角色权限数据:', row.permissions)
    
    // 构建并处理菜单树数据
    const menuTree = buildMenuTree(asyncRoutes)
    processedMenuList.value = processMenuTree(menuTree)
    
    // 解析权限数据
    let permissions: string[] = []
    if (row.permissions) {
      if (typeof row.permissions === 'string') {
        permissions = row.permissions.includes(',')
          ? row.permissions.split(',')
          : [row.permissions]
      } else if (Array.isArray(row.permissions)) {
        permissions = [...row.permissions]
      }
    }
    
    // 保存解析后的权限
    selectedPermissions.value = permissions
    
    // 收集所有菜单权限key
    const availableKeys: string[] = []
    const collectKeys = (nodes: any[]) => {
      nodes.forEach(node => {
        if (node.name) {
          availableKeys.push(node.name)
        }
        if (node.children && node.children.length > 0) {
          collectKeys(node.children)
        }
      })
    }
    collectKeys(processedMenuList.value)
    
    // 详细日志记录
    console.log('角色信息:', row.roleName, row.roleCode)
    console.log('角色拥有权限:', permissions)
    console.log('菜单系统可用权限:', availableKeys)
    
    // 找出匹配和不匹配的权限
    const matchedPermissions = permissions.filter(perm => availableKeys.includes(perm))
    const unmatchedPermissions = permissions.filter(perm => !availableKeys.includes(perm))
    console.log('匹配的权限:', matchedPermissions)
    console.log('未匹配的权限:', unmatchedPermissions)
    
    // 显示弹窗
    permissionDialog.value = true
    
    // 使用setTimeout确保DOM更新完成
    setTimeout(() => {
      if (treeRef.value) {
        // 先清空选中状态
        treeRef.value.setCheckedKeys([])
        
        // 手动选中匹配的权限
        if (matchedPermissions.length > 0) {
          console.log('设置选中的权限:', matchedPermissions)
          treeRef.value.setCheckedKeys(matchedPermissions)
          
          // 展开所有节点以便查看
          treeRef.value.expandAll()
          isExpandAll.value = true
        } else {
          // 检查是否为超级管理员，是则默认选中所有权限
          if (row.roleCode === 'R_SUPER') {
            console.log('为超级管理员设置所有权限')
            treeRef.value.setCheckedKeys(availableKeys)
            treeRef.value.expandAll()
            isExpandAll.value = true
          } else {
            console.log('没有匹配的权限')
          }
        }
      }
    }, 300)
  }

// 处理菜单树数据
const processMenuTree = (menuList: any[]) => {
  return menuList.map(menu => {
    // 直接使用menu.name作为权限标识，与异步路由定义保持一致
    const name = menu.name || `menu_${Math.random().toString(36).substr(2, 9)}`
    
    const processedMenu = {
      ...menu,
      // 确保name属性与异步路由定义一致
      name: name,
      // 添加isAuth属性用于标识是否为需要权限的节点
      isAuth: !!menu.name,
      // 确保title属性存在且正确
      title: menu.meta?.title || menu.title || menu.label || '未命名菜单',
      // 为了兼容，同时设置label属性
      label: menu.meta?.title || menu.title || menu.label || '未命名菜单'
    }
    
    if (processedMenu.children && processedMenu.children.length > 0) {
      processedMenu.children = processMenuTree(processedMenu.children)
    }
    
    return processedMenu
  })
}

// 处理树节点选中事件
const handleTreeCheck = (data: any, checkedInfo: any) => {
  // 这里可以添加额外的处理逻辑
  console.log('选中的节点:', data)
  console.log('选中信息:', checkedInfo)
}

// 切换展开/收起所有节点
const toggleExpandAll = () => {
  if (treeRef.value) {
    if (isExpandAll.value) {
      treeRef.value.collapseAll()
    } else {
      treeRef.value.expandAll()
    }
    isExpandAll.value = !isExpandAll.value
  }
}

// 切换全选/取消全选
const toggleSelectAll = () => {
  if (treeRef.value) {
    if (isSelectAll.value) {
      treeRef.value.setCheckedKeys([])
    } else {
      // 获取所有可授权节点的key
      const allKeys: string[] = []
      const collectKeys = (nodes: any[]) => {
        nodes.forEach(node => {
          // 只要有name属性就认为是可授权节点，不局限于叶子节点
          if (node.name) {
            allKeys.push(node.name)
          }
          if (node.children && node.children.length > 0) {
            collectKeys(node.children)
          }
        })
      }
      collectKeys(processedMenuList.value)
      console.log('全选的权限key:', allKeys)
      treeRef.value.setCheckedKeys(allKeys)
    }
    isSelectAll.value = !isSelectAll.value
  }
}

// 保存菜单权限
  const savePermission = async () => {
    if (!currentRoleData.value || !treeRef.value) return
    
    try {
      // 获取当前选中的权限key，使用getCheckedKeys获取全选和半选的节点
      const checkedKeys = treeRef.value.getCheckedKeys(true) // true表示包含半选节点
      console.log('选中的权限key:', checkedKeys)
      
      // 准备完整的请求数据 - 必须包含API所需的所有字段
      const requestData = {
        roleName: currentRoleData.value.roleName,  // 必需字段
        description: currentRoleData.value.description || '',  // 必需字段，设置默认值
        status: currentRoleData.value.status === '启用' ? 1 : 0,  // 转换状态为数字格式
        permissions: checkedKeys.join(',')  // 权限字符串，用逗号分隔
      }
      
      console.log('发送给后端的请求数据:', requestData)
      
      // 调用更新权限API
      const response = await RoleService.updateRole(currentRoleData.value.id, requestData)
      console.log('更新权限响应:', response)
      
      // 成功后立即更新当前角色的数据，确保下次打开时能看到更新后的权限
      if ((response as any).code === 200 || (response as any).code === undefined) {
        // 找到当前角色在表格数据中的索引
        const roleIndex = tableData.value.findIndex(item => item.id === currentRoleData.value.id)
        if (roleIndex !== -1) {
          // 更新表格中的权限数据
          tableData.value[roleIndex].permissions = requestData.permissions
          console.log('已更新表格中的权限数据')
        }
        
        ElMessage.success('菜单权限设置成功')
      }
      
      // 关闭弹窗并刷新数据，确保最新数据显示
      permissionDialog.value = false
      fetchRoleList()
    } catch (error: any) {
      console.error('保存菜单权限失败:', error)
      ElMessage.error(error.message || '保存失败，请稍后重试')
    }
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
    
    // 根据不同的对话框类型准备不同的请求参数
    let requestData: any
    let actionName = ''
    let successMessage = ''
    let response: any
    
    if (dialogType.value === 'add') {
      // 新增角色 - 不包含permissions字段，确保角色编码为大写
      requestData = {
        roleCode: formData.roleCode.toUpperCase(),
        roleName: formData.roleName,
        description: formData.description,
        status: Number(formData.status)
      }
      response = await RoleService.createRole(requestData)
      actionName = '新增'
      successMessage = '角色创建成功'
    } else if (dialogType.value === 'edit') {
      // 编辑角色 - 不包含permissions字段，确保角色编码为大写
      requestData = {
        roleCode: formData.roleCode.toUpperCase(),
        roleName: formData.roleName,
        description: formData.description,
        status: Number(formData.status)
      }
      response = await RoleService.updateRole(formData.id as unknown as string | number, requestData)
      actionName = '编辑'
      successMessage = '角色更新成功'
    }
    
    console.log(`${actionName}响应:`, response)
    ElMessage.success(successMessage)
    
    // 重新获取角色列表以显示最新数据
    fetchRoleList()
    handleClose()
  } catch (error: any) {
    console.error(`${dialogType.value === 'add' ? '新增' : '编辑'}角色失败:`, error)
    ElMessage.error(error.message || '操作失败，请稍后重试')
  }
}

// 切换角色状态（禁用/启用）
const toggleRoleStatus = async (row: any) => {
  try {
    const newStatus = row.status === '启用' ? '禁用' : '启用'
    const actionName = newStatus === '启用' ? '启用' : '禁用'
    
    await ElMessageBox.confirm(
      `确定要${actionName}角色「${row.roleName}」吗？`,
      `${actionName}确认`,
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    // 调用切换状态API
    const response = await RoleService.toggleRoleStatus(row.id, { enable: newStatus === '启用' })
    console.log('切换状态响应:', response)
    
    // 更新本地数据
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
      console.error(`切换角色状态失败:`, error)
      ElMessage.error(error.message || '操作失败，请稍后重试')
    }
  }
}

// 删除角色
const deleteRole = async (row: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除角色「${row.roleName}」吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    // 调用删除角色API
    const response = await RoleService.deleteRole(row.id)
    console.log('删除角色响应:', response)
    
    // 从本地数据中移除
    const index = tableData.value.findIndex(item => item.id === row.id)
    if (index > -1) {
      tableData.value.splice(index, 1)
      pagination.total--
    }
    
    ElMessage.success('删除成功')
  } catch (error: any) {
    // 用户取消操作不显示错误
    if (error !== 'cancel') {
      console.error('删除角色失败:', error)
      ElMessage.error(error.message || '删除失败，请稍后重试')
    }
  }
}

// 处理选择变化
const handleSelectionChange = (selection: any[]) => {
  console.log('选中的角色:', selection)
}

// 手动刷新数据
const manualRefresh = () => {
  pagination.currentPage = 1
  fetchRoleList()
}

// 分页大小变化
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.currentPage = 1
  fetchRoleList()
}

// 当前页变化
const handleCurrentChange = (current: number) => {
  pagination.currentPage = current
  fetchRoleList()
}

// 清空搜索条件
const clearSearch = () => {
  searchForm.roleCode = ''
  searchForm.roleName = ''
  pagination.currentPage = 1
  fetchRoleList()
}

// 页面挂载时加载数据
onMounted(() => {
  fetchRoleList()
})
</script>

<style scoped>
/* 角色管理页面样式 */
.role-page {
  width: 100%;
  height: 100%;
  overflow-x: auto; /* 允许水平滚动 */
  overflow-y: auto; /* 允许垂直滚动 */
}

.art-table-card {
  margin-bottom: 0;
  width: 100%;
  min-width: 1000px; /* 确保表格有最小宽度，避免在小屏幕上内容挤压 */
}

.table-header {
  margin-bottom: 16px;
}

.pagination-container {
  margin-top: 16px;
  text-align: right;
}

/* 确保表格在容器中正确显示 */
:deep(.el-table) {
  width: 100%;
  overflow: visible;
}

/* 解决固定列导致的水平滚动问题 */
:deep(.el-table__body-wrapper) {
  overflow-x: auto;
}

/* 确保表格内容在各种宽度下都能正确显示 */
:deep(.el-table__header),
:deep(.el-table__body) {
  width: 100% !important;
}
</style>
