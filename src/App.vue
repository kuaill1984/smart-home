<template>
  <!-- 应用主页面 -->
  <ElConfigProvider size="default" :locale="locales[language]" :z-index="3000">
    <!-- 路由视图 -->
    <RouterView></RouterView>
    <!-- 路由视图结束 -->
  </ElConfigProvider>
  <!-- 应用主页面结束 -->
</template>

<!-- 应用主页面脚本 -->
<script setup lang="ts">
  import { useUserStore } from './store/modules/user'
  import zh from 'element-plus/es/locale/lang/zh-cn'
  import en from 'element-plus/es/locale/lang/en'
  import { systemUpgrade } from './utils/sys'

  import { setThemeTransitionClass } from './utils/theme/animation'
  import { checkStorageCompatibility } from './utils/storage'

  const userStore = useUserStore()
  const { language } = storeToRefs(userStore)

  const locales = {
    zh: zh,
    en: en
  }

  onBeforeMount(() => {
    setThemeTransitionClass(true)
  })

  onMounted(() => {
    // 检查存储兼容性
    checkStorageCompatibility()
    // 提升暗黑主题下页面刷新视觉体验
    setThemeTransitionClass(false)
    // 系统升级
    systemUpgrade()
  })
</script>
