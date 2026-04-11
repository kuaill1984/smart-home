<!-- 登录页面 -->
<template>
  <div class="login">                                         <!-- 登录页面名称 -->
    <LoginLeftView></LoginLeftView>                           <!-- 左侧图片 -->
    <div class="right-wrap">                                  <!-- 右侧登录框 -->
      <div class="top-right-wrap">                            <!-- 右侧登录框顶部按钮 -->
        <div class="btn theme-btn" @click="themeAnimation">   <!-- 右侧登录框顶部按钮主题切换按钮 -->
          <i class="iconfont-sys">                            <!-- 右侧登录框顶部按钮主题切换按钮图标 -->
            {{ isDark ? '&#xe6b5;' : '&#xe725;' }}            <!-- 右侧登录框顶部按钮主题切换按钮图标内容 -->
          </i>
        </div>
        <ElDropdown @command="changeLanguage" popper-class="langDropDownStyle">                           <!-- 右侧登录框顶部按钮语言切换按钮 -->
          <div class="btn language-btn">                                                                  <!-- 右侧登录框顶部按钮语言切换按钮内容 -->
            <i class="iconfont-sys icon-language">&#xe611;</i>                                            <!-- 右侧登录框顶部按钮语言切换按钮图标 -->
          </div>
          <template #dropdown>                                                                            <!-- 右侧登录框顶部按钮语言切换按钮内容 -->
            <ElDropdownMenu>
              <div v-for="lang in languageOptions" :key="lang.value" class="lang-btn-item">               <!-- 右侧登录框顶部按钮语言切换按钮 -->
                <ElDropdownItem :command="lang.value" :class="{ 'is-selected': locale === lang.value }">  <!-- 右侧登录框顶部按钮语言切换按钮内容 -->
                  <span class="menu-txt">{{ lang.label }}</span>                                          <!-- 右侧登录框顶部按钮语言切换按钮内容 -->
                  <i v-if="locale === lang.value" class="iconfont-sys icon-check">&#xe621;</i>            <!-- 右侧登录框顶部按钮语言切换按钮图标 -->
                </ElDropdownItem>
              </div>
            </ElDropdownMenu>
          </template>
        </ElDropdown>
      </div>
      <div class="header">                                                                                              <!-- 右侧登录框顶部按钮语言切换按钮内容 -->
        <ArtLogo class="icon" />                                                                                        <!-- 右侧登录框顶部按钮语言切换按钮图标 --> 
        <h1>{{ systemName }}</h1>                                                                                       <!-- 右侧登录框顶部按钮语言切换按钮内容 -->
      </div>
      <div class="login-wrap">                                                                                          <!-- 右侧登录框登录表单 -->
        <div class="form">                                                                                              <!-- 登录表单 -->
          <h3 class="title">{{ $t('login.title') }}</h3>                                                                <!-- 登录表单标题 -->
          <p class="sub-title">{{ $t('login.subTitle') }}</p>                                                           <!-- 登录表单副标题 -->
          <ElForm ref="formRef" :model="formData" :rules="rules" @keyup.enter="handleSubmit" style="margin-top: 25px">  <!-- 登录表单 -->
            <ElFormItem prop="account">                                                                                 <!-- 登录表单账号选择器 -->
              <ElSelect v-model="formData.account" @change="setupAccount" class="account-select">                       <!-- 登录表单账号选择器内容 -->
                <ElOption v-for="account in accounts" :key="account.key" :label="account.label" :value="account.key">   <!-- 登录表单账号选择器选项 -->
                  <span>{{ account.label }}</span>                                                                      <!-- 登录表单账号选择器选项内容 -->
                </ElOption>
              </ElSelect>
            </ElFormItem>
            <ElFormItem prop="username">
              <ElInput :placeholder="$t('login.placeholder[0]')" v-model.trim="formData.username" />
            </ElFormItem>
            <ElFormItem prop="password">
              <ElInput
                :placeholder="$t('login.placeholder[1]')"
                v-model.trim="formData.password"
                type="password"
                radius="8px"
                autocomplete="off"
                show-password
              />
            </ElFormItem>
            <div class="drag-verify">
              <div class="drag-verify-content" :class="{ error: !isPassing && isClickPass }">
                <ArtDragVerify
                  ref="dragVerify"
                  v-model:value="isPassing"
                  :text="$t('login.sliderText')"
                  textColor="var(--art-gray-800)"
                  :successText="$t('login.sliderSuccessText')"
                  :progressBarBg="getCssVar('--el-color-primary')"
                  background="var(--art-gray-200)"
                  handlerBg="var(--art-main-bg-color)"
                />
              </div>
              <p class="error-text" :class="{ 'show-error-text': !isPassing && isClickPass }">{{$t('login.placeholder[2]')}}</p>
            </div>

            <div class="forget-password">
              <ElCheckbox v-model="formData.rememberPassword">{{$t('login.rememberPwd')}}</ElCheckbox>
              <RouterLink :to="RoutesAlias.ForgetPassword">{{ $t('login.forgetPwd') }}</RouterLink>
            </div>

            <div style="margin-top: 30px">
              <ElButton
                class="login-btn"
                type="primary"
                @click="handleSubmit"
                :loading="loading"
                v-ripple
              >
                {{ $t('login.btnText') }}
              </ElButton>
            </div>

            <div class="footer">
              <p>
                {{ $t('login.noAccount') }}
                <RouterLink :to="RoutesAlias.Register">{{ $t('login.register') }}</RouterLink>
              </p>
            </div>
          </ElForm>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import AppConfig from '@/config'
  import { RoutesAlias } from '@/router/routesAlias'
  import { ElNotification, ElMessage } from 'element-plus'
  import { useUserStore } from '@/store/modules/user'
  import { getCssVar } from '@/utils/ui'
  import { languageOptions } from '@/locales'
  import { LanguageEnum } from '@/enums/appEnum'
  import { useI18n } from 'vue-i18n'
  import { HttpError } from '@/utils/http/error'
  import { themeAnimation } from '@/utils/theme/animation'
  import { UserService } from '@/api/usersApi'
  import { computed, ref, onMounted } from 'vue'
  import { storeToRefs } from 'pinia'

  defineOptions({ name: 'Login' })

  const { t } = useI18n()
  import { useSettingStore } from '@/store/modules/setting'
  import type { FormInstance, FormRules } from 'element-plus'

  type AccountKey = 'super' | 'admin' | 'user'

  export interface Account                              // 登录账号接口
  {
    key: AccountKey                                     // 账号类型
    label: string                                       // 账号类型显示名称
    userName: string                                    // 账号用户名
    password: string                                    // 账号密码
    roles: string[]                                     // 账号角色列表
  }

  // 登录界面账号列表
  const accounts = computed<Account[]>(() => [
    {
      key: 'super',
      label: t('login.roles.super'),
      userName: 'admin',
      password: 'admin123',
      roles: ['R_SUPER']
    },
    {
      key: 'admin',
      label: t('login.roles.admin'),
      userName: 'manager',
      password: '123456',
      roles: ['R_ADMIN']
    },
    {
      key: 'user',
      label: t('login.roles.user'),
      userName: 'user',
      password: '123456',
      roles: ['R_USER']
    }
  ])

  const settingStore = useSettingStore()
  const { isDark } = storeToRefs(settingStore)

  const dragVerify = ref()

  const userStore = useUserStore()
  const router = useRouter()
  const isPassing = ref(false)
  const isClickPass = ref(false)

  const systemName = AppConfig.systemInfo.name
  const formRef = ref<FormInstance>()

  const formData = reactive({
    account: '',
    username: '',
    password: '',
    rememberPassword: true
  })

  const rules = computed<FormRules>(() => ({
    username: [{ required: true, message: t('login.placeholder[0]'), trigger: 'blur' }],
    password: [{ required: true, message: t('login.placeholder[1]'), trigger: 'blur' }]
  }))

  const loading = ref(false)

  onMounted(() => {
    setupAccount('super')
  })

  // 设置账号
  const setupAccount = (key: AccountKey) => {
    const selectedAccount = accounts.value.find((account: Account) => account.key === key)
    formData.account = key
    formData.username = selectedAccount?.userName ?? ''
    formData.password = selectedAccount?.password ?? ''
  }

  // 登录
  const handleSubmit = async () => {
    if (!formRef.value) return

    try {
      // 表单验证
      const valid = await formRef.value.validate()
      if (!valid) return

      // 拖拽验证
      if (!isPassing.value) {
        isClickPass.value = true
        return
      }

      loading.value = true

      // 登录请求
      const { username, password } = formData

      // 添加详细日志，查看 API 返回的实际数据结构
      console.log('Login request parameters:', { username, password })
      
      // UserService.login 返回的是登录成功后的 data 对象 { token, user }
      const loginData = await UserService.login({
        username,
        password
      })
      
      // 详细打印登录数据
      console.log('========== LOGIN RESPONSE DEBUG ==========')
      console.log('1. loginData:', loginData)
      console.log('2. loginData type:', typeof loginData)
      console.log('3. loginData is null/undefined:', loginData == null)
      
      if (loginData != null && typeof loginData === 'object') {
        console.log('4. loginData keys:', Object.keys(loginData))
        console.log('5. has token property:', 'token' in loginData)
        console.log('6. token value:', loginData.token)
        console.log('7. has data property:', 'data' in loginData)
        if (loginData.data) {
          console.log('8. data keys:', Object.keys(loginData.data))
          console.log('9. data.token:', loginData.data.token)
        }
      }
      console.log('============================================')

      // 验证登录数据是否包含 token - 支持多种格式
      let token = null
      if (loginData?.token) {
        token = loginData.token
        console.log('✅ Found token in loginData.token')
      } else if (loginData?.data?.token) {
        token = loginData.data.token
        console.log('✅ Found token in loginData.data.token')
      }
      
      if (!token) {
        console.error('❌ NO TOKEN FOUND! Full object:', JSON.stringify(loginData, null, 2))
        throw new Error('Login failed - no token received')
      }

      console.log('🎉 Token extracted successfully:', token.substring(0, 20) + '...')

      // 存储 token
      userStore.setToken(token)
      
      // 获取用户信息
      const userInfo = await UserService.getUserInfo()
      userStore.setUserInfo(userInfo)
      userStore.setLoginStatus(true)

      // 登录成功处理
      showLoginSuccessNotice()
      router.push('/dashboard/console')
    } catch (error) {
      // 显示错误消息并记录日志
      if (error instanceof HttpError) {
        ElMessage.error(error.message || '登录失败，请检查账号密码')
        console.log('[Login Error]', error.code, error.message)
      } else {
        ElMessage.error('登录失败，请检查账号密码是否正确')
        console.error('[Login] Unexpected error:', error)
        console.log('Login request parameters:', { username: formData.username, password: formData.password })
      }
    } finally {
      loading.value = false
      resetDragVerify()
    }
  }

  // 重置拖拽验证
  const resetDragVerify = () => {
    dragVerify.value.reset()
  }

  // 登录成功提示
  const showLoginSuccessNotice = () => {
    setTimeout(() => {
      ElNotification({
        title: t('login.success.title'),
        type: 'success',
        duration: 2500,
        zIndex: 10000,
        message: `${t('login.success.message')}, ${systemName}!`
      })
    }, 150)
  }

  // 切换语言
  const { locale } = useI18n()

  const changeLanguage = (lang: LanguageEnum) => {
    if (locale.value === lang) return
    locale.value = lang
    userStore.setLanguage(lang)
  }
</script>

<style lang="scss" scoped>
  @use './index';
</style>
