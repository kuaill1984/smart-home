<!-- 用户对话框 -->
<template>
  <ElDialog
    v-model="dialogVisible"
    :title="dialogType === 'add' ? '添加用户' : '编辑用户'"
    width="30%"
    align-center
  >
    <ElForm ref="formRef" :model="formData" :rules="rules" label-width="80px">
      <ElFormItem label="用户名" prop="username">
        <ElInput v-model="formData.username" />
      </ElFormItem>
      <ElFormItem label="手机号" prop="phone">
        <ElInput v-model="formData.phone" />
      </ElFormItem>
      <ElFormItem label="性别" prop="gender">
        <ElSelect v-model="formData.gender">
          <ElOption label="男" value="男" />
          <ElOption label="女" value="女" />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="角色" prop="role">
        <ElSelect v-model="formData.role" multiple>
          <ElOption
            v-for="role in roleList"
            :key="role.roleCode"
            :value="role.roleCode"
            :label="role.roleName"
          />
        </ElSelect>
      </ElFormItem>
    </ElForm>
    <template #footer>
      <div class="dialog-footer">
        <ElButton @click="dialogVisible = false">取消</ElButton>
        <ElButton type="primary" @click="handleSubmit">提交</ElButton>
      </div>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import type { Role } from '@/mock/temp/formData'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage } from 'element-plus'
import { ref, reactive, computed, onMounted } from 'vue'
import { RoleService } from '@/api/roleApi'

  interface Props {
    visible: boolean
    type: string
    userData?: any
  }

  interface Emits {
    (e: 'update:visible', value: boolean): void
    (e: 'submit'): void
  }

  const props = defineProps<Props>()
  const emit = defineEmits<Emits>()

  // 格式化时间，移除毫秒部分
  const formatDateTime = (dateString?: string): string => {
    if (!dateString) return '';
    try {
      // 移除毫秒部分，格式化为YYYY-MM-DD HH:mm:ss
      const date = new Date(dateString);
      return date.toISOString().replace('T', ' ').substring(0, 19);
    } catch (error) {
      console.error('时间格式化错误:', error);
      return '';
    }
  }

  // 角色列表数据
  const roleList = ref<Role[]>([])

  // 加载角色列表数据
  const loadRoleList = () => {
    try {
      console.log('开始加载角色列表...')
      // 调用RoleService获取角色列表 - 使用Promise链处理
      RoleService.getRoleList()
        .then((result) => {
          console.log('角色列表API响应:', result)
          
          // 分析API响应结构
          console.log('角色API响应分析:', {
            hasCode: (result as any).code !== undefined,
            code: (result as any).code,
            hasData: (result as any).data !== undefined,
            dataType: typeof (result as any).data,
            isArray: Array.isArray((result as any).data)
          });
          
          // 处理不同格式的响应
          if (result && (result as any).code !== undefined) {
            // 标准API响应格式
            if ((result as any).code === 0 || (result as any).code === 200) {
              // 安全处理data字段 - 处理undefined或非数组的情况
              const roleData = (result as any).data ? Array.isArray((result as any).data) ? (result as any).data : [] : [];
              console.log('处理前角色数据:', roleData);
              
              // 数据处理 - 过滤无效项并格式化时间
              roleList.value = roleData
                .filter((item: any) => item !== null && item !== undefined) // 过滤空值
                .map((item: any) => {
                  // 格式化时间字段，移除毫秒部分
                  return {
                    ...item,
                    date: item.createdAt ? new Date(item.createdAt).toISOString() : new Date().toISOString(),
                    // 格式化时间字段
                    createdAt: formatDateTime(item.createdAt),
                    updatedAt: formatDateTime(item.updatedAt)
                  };
                });
              
              console.log('角色列表数据处理完成:', roleList.value);
              console.log('角色列表长度:', roleList.value.length);
            } else {
              console.error('获取角色列表失败:', result);
              ElMessage.error(`获取角色列表失败: ${(result as any).msg || '未知错误'}`);
              roleList.value = []; // 清空列表
            }
          } else if (Array.isArray(result)) {
            // 兼容直接返回数组的情况
            console.log('处理前角色数据(直接数组):', result);
            
            roleList.value = result
              .filter((item: any) => item !== null && item !== undefined)
              .map((item: any) => ({
                ...item,
                date: item.createdAt ? new Date(item.createdAt).toISOString() : new Date().toISOString(),
                createdAt: formatDateTime(item.createdAt),
                updatedAt: formatDateTime(item.updatedAt)
              }));
            
            console.log('角色列表处理完成(直接数组):', roleList.value);
          } else {
            console.error('获取角色列表响应格式未知:', result)
            ElMessage.error('获取角色列表失败，响应格式未知')
          }
        })
        .catch((error: any) => {
          // 安全访问error对象的属性
          const errorObj = error as any;
          
          console.error('获取角色列表Promise异常捕获:', {
            message: errorObj.message || error.message,
            stack: errorObj.stack || error.stack,
            name: errorObj.name || error.name,
            // 检查是否存在code字段
            hasCode: errorObj.code !== undefined,
            code: errorObj.code,
            // 安全检查是否为自定义错误并且code为0
            isHttpErrorWithCodeZero: errorObj.code === 0
          });
          
          // 特殊处理：如果是code为0的错误，这可能是成功响应被错误标记
          if (errorObj.code === 0) {
            console.warn('检测到code为0的错误响应，尝试恢复数据...');
            // 尝试从错误中提取数据
              if (errorObj.data && Array.isArray(errorObj.data)) {
                console.log('从错误中提取的角色数据:', errorObj.data);
                roleList.value = errorObj.data
                  .filter((item: any) => item !== null && item !== undefined)
                  .map((item: any) => ({
                    ...item,
                    date: item.createdAt ? new Date(item.createdAt).toISOString() : new Date().toISOString(),
                    createdAt: formatDateTime(item.createdAt),
                    updatedAt: formatDateTime(item.updatedAt)
                  }));
                console.log('恢复的角色列表:', roleList.value);
                // 不显示错误信息，因为这可能是成功的响应
              } else {
                ElMessage.error('获取角色列表数据异常，请重试');
              }
            } else {
              ElMessage.error('获取角色列表失败，请检查网络连接');
              roleList.value = [];
            }
            roleList.value = roleList.value || []; // 确保是数组
        })
        .finally(() => {
          console.log('角色列表加载流程完成，最终角色数量:', roleList.value.length);
        });
    } catch (error: any) {
      console.error('获取角色列表外部异常捕获:', {
        message: error.message,
        stack: error.stack,
        name: error.name
      });
      ElMessage.error('加载角色列表时发生未预期错误');
      roleList.value = []; // 确保是数组
    }
  }

onMounted(() => {
  loadRoleList()
})

  // 对话框显示控制
  const dialogVisible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value)
  })

  const dialogType = computed(() => props.type)

  // 表单实例
  const formRef = ref<FormInstance>()

  // 表单数据
  const formData = reactive({
    username: '',
    phone: '',
    gender: '男',
    role: [] as string[]
  })

  // 表单验证规则
  const rules: FormRules = {
    username: [
      { required: true, message: '请输入用户名', trigger: 'blur' },
      { min: 2, max: 20, message: '长度在 2 到 20 个字符', trigger: 'blur' }
    ],
    phone: [
      { required: true, message: '请输入手机号', trigger: 'blur' },
      { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号格式', trigger: 'blur' }
    ],
    gender: [{ required: true, message: '请选择性别', trigger: 'blur' }],
    role: [{ required: true, message: '请选择角色', trigger: 'blur' }]
  }

  // 初始化表单数据
  const initFormData = () => {
    const isEdit = props.type === 'edit' && props.userData
    const row = props.userData

    Object.assign(formData, {
      username: isEdit ? row.userName || '' : '',
      phone: isEdit ? row.userPhone || '' : '',
      gender: isEdit ? row.userGender || '男' : '男',
      role: isEdit ? (Array.isArray(row.userRoles) ? row.userRoles : []) : []
    })
  }

  // 统一监听对话框状态变化
  watch(
    () => [props.visible, props.type, props.userData],
    ([visible]) => {
      if (visible) {
        initFormData()
        nextTick(() => {
          formRef.value?.clearValidate()
        })
      }
    },
    { immediate: true }
  )

  // 提交表单
  const handleSubmit = async () => {
    if (!formRef.value) return

    await formRef.value.validate((valid) => {
      if (valid) {
        ElMessage.success(dialogType.value === 'add' ? '添加成功' : '更新成功')
        dialogVisible.value = false
        emit('submit')
      }
    })
  }
</script>
