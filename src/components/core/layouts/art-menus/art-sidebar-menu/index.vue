<!-- 左侧菜单 或 双列菜单 -->
<template>
  <div
    class="layout-sidebar"
    v-if="showLeftMenu || isDualMenu"
    :class="{ 'no-border': menuList.length === 0 }"
  >
    <!-- 双列菜单（左侧） -->
    <div v-if="isDualMenu" class="dual-menu-left" :style="{ background: getMenuTheme.background }">
      <ArtLogo class="logo" @click="navigateToHome" />

      <ElScrollbar style="height: calc(100% - 135px)">
        <ul>
          <li v-for="menu in firstLevelMenus" :key="menu.path" @click="handleMenuJump(menu, true)">
            <ElTooltip
              class="box-item"
              effect="dark"
              :content="$t(menu.meta.title)"
              placement="right"
              :offset="25"
              :hide-after="0"
              :disabled="dualMenuShowText"
            >
              <div
                :class="{
                  'is-active': menu.meta.isFirstLevel
                    ? menu.path === route.path
                    : menu.path === firstLevelMenuPath
                }"
                :style="{
                  margin: dualMenuShowText ? '5px' : '15px',
                  height: dualMenuShowText ? '60px' : '46px'
                }"
              >
                <i
                  class="iconfont-sys"
                  v-html="menu.meta.icon"
                  :style="{
                    fontSize: dualMenuShowText ? '18px' : '22px',
                    marginBottom: dualMenuShowText ? '5px' : '0'
                  }"
                />
                <span v-if="dualMenuShowText">
                  {{ $t(menu.meta.title) }}
                </span>
                <div v-if="menu.meta.showBadge" class="art-badge art-badge-dual" />
              </div>
            </ElTooltip>
          </li>
        </ul>
      </ElScrollbar>

      <div class="switch-btn" @click="toggleDualMenuMode">
        <i class="iconfont-sys">&#xe798;</i>
      </div>
    </div>

    <!-- 左侧菜单 || 双列菜单（右侧） -->
    <div
      v-show="menuList.length > 0"
      class="menu-left"
      :class="`menu-left-${getMenuTheme.theme} menu-left-${!menuOpen ? 'close' : 'open'}`"
      :style="{ background: getMenuTheme.background }"
    >
      <ElScrollbar style="height: calc(100% - 10px)">
        <div
          class="header"
          @click="navigateToHome"
          :style="{ background: getMenuTheme.background }"
        >
          <ArtLogo v-if="!isDualMenu" class="logo" />

          <p
            :class="{ 'is-dual-menu-name': isDualMenu }"
            :style="{
              color: getMenuTheme.systemNameColor,
              opacity: !menuOpen ? 0 : 1
            }"
          >
            {{ AppConfig.systemInfo.name }}
          </p>
        </div>

        <ElMenu
          :class="'el-menu-' + getMenuTheme.theme"
          :collapse="!menuOpen"
          :default-active="routerPath"
          :text-color="getMenuTheme.textColor"
          :unique-opened="uniqueOpened"
          :background-color="getMenuTheme.background"
          :active-text-color="getMenuTheme.textActiveColor"
          :default-openeds="defaultOpenedMenus"
          :popper-class="`menu-left-${getMenuTheme.theme}-popper`"
          :show-timeout="50"
          :hide-timeout="50"
        >
          <SidebarSubmenu
            :list="menuList"
            :isMobile="isMobileMode"
            :theme="getMenuTheme"
            @close="handleMenuClose"
          />
        </ElMenu>
      </ElScrollbar>

      <div
        class="menu-model"
        @click="toggleMenuVisibility"
        :style="{
          opacity: !menuOpen ? 0 : 1,
          transform: showMobileModal ? 'scale(1)' : 'scale(0)'
        }"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
  import AppConfig from '@/config'
  import { useSettingStore } from '@/store/modules/setting'
  import { MenuTypeEnum, MenuWidth } from '@/enums/appEnum'
  import { useMenuStore } from '@/store/modules/menu'
  import { isIframe } from '@/utils/navigation'
  import { handleMenuJump } from '@/utils/navigation'
  import SidebarSubmenu from './widget/SidebarSubmenu.vue'
  import { useCommon } from '@/composables/useCommon'

  defineOptions({ name: 'ArtSidebarMenu' })

  const MOBILE_BREAKPOINT = 800
  const ANIMATION_DELAY = 350
  const MENU_CLOSE_WIDTH = MenuWidth.CLOSE

  const route = useRoute()
  const router = useRouter()
  const settingStore = useSettingStore()

  const { getMenuOpenWidth, menuType, uniqueOpened, dualMenuShowText, menuOpen, getMenuTheme } =
    storeToRefs(settingStore)

  // 组件内部状态
  const defaultOpenedMenus = ref<string[]>([])
  const isMobileMode = ref(false)
  const showMobileModal = ref(false)
  const currentScreenWidth = ref(0)

  // 菜单宽度相关
  const menuopenwidth = computed(() => getMenuOpenWidth.value)
  const menuclosewidth = computed(() => MENU_CLOSE_WIDTH)

  // 菜单类型判断
  const isTopLeftMenu = computed(() => menuType.value === MenuTypeEnum.TOP_LEFT)
  const showLeftMenu = computed(
    () => menuType.value === MenuTypeEnum.LEFT || menuType.value === MenuTypeEnum.TOP_LEFT
  )
  const isDualMenu = computed(() => menuType.value === MenuTypeEnum.DUAL_MENU)

  // 路由相关
  const firstLevelMenuPath = computed(() => route.matched[0]?.path)
  const routerPath = computed(() => String(route.meta.activePath || route.path))

  // 确保递归过滤所有层级的菜单，只返回非隐藏的菜单项
  const filterHiddenMenus = (items: any[]): any[] => {
    return items
      .filter(item => !item.meta?.isHide)
      .map(item => ({
        ...item,
        children: item.children ? filterHiddenMenus(item.children) : undefined
      }))
  }

  // 菜单数据
  const firstLevelMenus = computed(() => {
    const allMenus = useMenuStore().menuList
    return filterHiddenMenus(allMenus)
  })

  const menuList = computed(() => {
    const menuStore = useMenuStore()
    const allMenus = menuStore.menuList
    
    // 先对原始菜单进行完整的递归过滤
    const fullyFilteredMenus = filterHiddenMenus(allMenus)
    
    // 如果不是顶部左侧菜单或双列菜单，返回完整过滤后的菜单列表
    if (!isTopLeftMenu.value && !isDualMenu.value) {
      return fullyFilteredMenus
    }

    // 处理 iframe 路径
    if (isIframe(route.path)) {
      return findIframeMenuList(route.path, fullyFilteredMenus)
    }

    // 处理一级菜单
    if (route.meta.isFirstLevel) {
      return []
    }

    // 返回当前顶级路径对应的子菜单
    const currentTopPath = `/${route.path.split('/')[1]}`
    
    // 在完全过滤后的菜单中查找当前顶级菜单
    const currentMenu = fullyFilteredMenus.find((menu) => menu.path === currentTopPath)
    
    // 返回经过过滤的子菜单（因为已经通过filterHiddenMenus递归过滤过了）
    return currentMenu?.children || []
  })

  /**
   * 检查是否为移动端屏幕
   */
  const isMobileScreen = (): boolean => {
    return document.body.clientWidth < MOBILE_BREAKPOINT
  }

  /**
   * 延迟隐藏移动端模态框
   */
  const delayHideMobileModal = (): void => {
    setTimeout(() => {
      showMobileModal.value = false
    }, ANIMATION_DELAY)
  }

  /**
   * 查找 iframe 对应的二级菜单列表
   */
  const findIframeMenuList = (currentPath: string, menuList: any[]) => {
    // 递归查找包含当前路径的菜单项
    const hasPath = (items: any[]): boolean => {
      for (const item of items) {
        if (item.path === currentPath) {
          return true
        }
        if (item.children && hasPath(item.children)) {
          return true
        }
      }
      return false
    }

    // 遍历一级菜单查找匹配的子菜单
    for (const menu of menuList) {
      if (menu.children && hasPath(menu.children)) {
        // 因为menuList已经通过filterHiddenMenus递归过滤过了，直接返回子菜单即可
        return menu.children
      }
    }
    return []
  }

  /**
   * 导航到首页
   */
  const navigateToHome = (): void => {
    router.push(useCommon().homePath.value)
  }

  /**
   * 切换菜单显示/隐藏
   */
  const toggleMenuVisibility = (): void => {
    settingStore.setMenuOpen(!menuOpen.value)

    // 移动端模态框控制逻辑
    if (isMobileScreen()) {
      if (!menuOpen.value) {
        // 菜单即将打开，立即显示模态框
        showMobileModal.value = true
      } else {
        // 菜单即将关闭，延迟隐藏模态框确保动画完成
        delayHideMobileModal()
      }
    }
  }

  /**
   * 处理菜单关闭（来自子组件）
   */
  const handleMenuClose = (): void => {
    if (isMobileScreen()) {
      settingStore.setMenuOpen(false)
      delayHideMobileModal()
    }
  }

  /**
   * 切换双列菜单模式
   */
  const toggleDualMenuMode = (): void => {
    settingStore.setDualMenuShowText(!dualMenuShowText.value)
  }

  /**
   * 处理屏幕尺寸变化
   */
  const handleScreenResize = (): void => {
    // 小屏幕自动折叠菜单
    if (currentScreenWidth.value < MOBILE_BREAKPOINT) {
      settingStore.setMenuOpen(false)
      // 在小屏幕上，如果菜单关闭则隐藏模态框
      if (!menuOpen.value) {
        showMobileModal.value = false
      }
    } else {
      // 大屏幕上始终隐藏模态框
      showMobileModal.value = false
    }
  }

  /**
   * 设置窗口大小监听器
   */
  const setupWindowResizeListener = (): void => {
    currentScreenWidth.value = document.body.clientWidth
    handleScreenResize()

    window.onresize = () => {
      currentScreenWidth.value = document.body.clientWidth
      handleScreenResize()
    }
  }

  /**
   * 监听菜单开关状态变化
   */
  watch(
    () => menuOpen.value,
    (isMenuOpen: boolean) => {
      if (!isMobileScreen()) {
        // 大屏幕设备上，模态框始终隐藏
        showMobileModal.value = false
      } else {
        // 小屏幕设备上，根据菜单状态控制模态框
        if (isMenuOpen) {
          // 菜单打开时立即显示模态框
          showMobileModal.value = true
        } else {
          // 菜单关闭时延迟隐藏模态框，确保动画完成
          delayHideMobileModal()
        }
      }
    }
  )

  onMounted(() => {
    setupWindowResizeListener()

    // 在组件挂载后添加服务器端调试日志
    setTimeout(() => {
      const menuStore = useMenuStore()
      console.log('服务器端日志 - 所有菜单项数量:', menuStore.menuList.length)

      // 遍历所有菜单项，打印它们的标题和isHide状态
      menuStore.menuList.forEach((menu, index) => {
        console.log(`服务器端日志 - 菜单项${index + 1}:`, {
          title: menu.meta?.title,
          path: menu.path,
          isHide: menu.meta?.isHide,
          hasChildren: (menu.children?.length ?? 0) > 0
        })
      })

      // 查找并打印"销存管理"和"财务管理"菜单项
      const inventoryMenu = menuStore.menuList.find((menu) => menu.meta?.title.includes('销存'))
      const financeMenu = menuStore.menuList.find((menu) => menu.meta?.title.includes('财务'))

      console.log('服务器端日志 - 销存管理菜单:', inventoryMenu)
      console.log('服务器端日志 - 财务管理菜单:', financeMenu)
    }, 1000)
  })
</script>

<style lang="scss" scoped>
  @use './style';
</style>

<style lang="scss">
  @use './theme';

  .layout-sidebar {
    // 展开的宽度
    .el-menu:not(.el-menu--collapse) {
      width: v-bind(menuopenwidth);
    }

    // 折叠后宽度
    .el-menu--collapse {
      width: v-bind(menuclosewidth);
    }
  }
</style>
