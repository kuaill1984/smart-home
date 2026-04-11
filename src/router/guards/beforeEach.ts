import type { Router, RouteLocationNormalized, NavigationGuardNext } from 'vue-router' // 引入路由类型定义
import { ref, nextTick } from 'vue' // 引入 Vue 响应式 ref 和 nextTick 函数
import NProgress from 'nprogress' // 引入 NProgress 进度条库
import { useSettingStore } from '@/store/modules/setting' // 引入设置状态管理模块
import { useUserStore } from '@/store/modules/user' // 引入用户状态管理模块
import { useMenuStore } from '@/store/modules/menu' // 引入菜单状态管理模块
import { setWorktab } from '@/utils/navigation' // 引入设置工作标签页函数
import { setPageTitle, setSystemTheme } from '../utils/utils' // 引入设置页面标题和系统主题函数
import { menuService } from '@/api/menuApi' // 引入菜单 API 服务
import { registerDynamicRoutes } from '../utils/registerRoutes' // 引入注册动态路由函数
import { AppRouteRecord } from '@/types/router' // 引入路由记录类型定义
import { RoutesAlias } from '../routesAlias' // 引入路由别名定义
import { menuDataToRouter } from '../utils/menuToRouter' // 引入菜单数据转换为路由配置函数
import { asyncRoutes } from '../routes/asyncRoutes' // 引入异步路由配置
import { loadingService } from '@/utils/ui' // 引入加载服务
import { useCommon } from '@/composables/useCommon' // 引入通用函数组合式 API
import { useWorktabStore } from '@/store/modules/worktab' // 引入工作标签页状态管理模块
import { UserService } from '@/api/usersApi' // 引入用户 API 服务

// 前端权限模式 loading 关闭延时，提升用户体验
const LOADING_DELAY = 100

// 是否已注册动态路由
const isRouteRegistered = ref(false)

// 跟踪是否需要关闭 loading
const pendingLoading = ref(false)

/**
 * 设置路由全局前置守卫
 */
export function setupBeforeEachGuard(router: Router): void {
  router.beforeEach(
    async (
      to: RouteLocationNormalized,
      from: RouteLocationNormalized,
      next: NavigationGuardNext
    ) => {
      try {
        await handleRouteGuard(to, from, next, router)
      } catch (error) {
        console.error('路由守卫处理失败:', error)
        next('/exception/500')
      }
    }
  )

  // 设置后置守卫以关闭 loading 和进度条
  setupAfterEachGuard(router)
}

/**
 * 设置路由全局后置守卫
 */
function setupAfterEachGuard(router: Router): void {
  router.afterEach(() => {
    // 关闭进度条
    const settingStore = useSettingStore()
    if (settingStore.showNprogress) {
      NProgress.done()
    }

    // 关闭 loading 效果
    if (pendingLoading.value) {
      nextTick(() => {
        loadingService.hideLoading()
        pendingLoading.value = false
      })
    }
  })
}

/**
 * 处理路由守卫逻辑
 */
async function handleRouteGuard(
  to: RouteLocationNormalized,
  from: RouteLocationNormalized,
  next: NavigationGuardNext,
  router: Router
): Promise<void> {
  const settingStore = useSettingStore()
  const userStore = useUserStore()

  // 处理进度条
  if (settingStore.showNprogress) {
    NProgress.start()
  }

  // 设置系统主题
  setSystemTheme(to)

  // 处理登录状态
  if (!(await handleLoginStatus(to, userStore, next))) {
    return
  }

  // 处理动态路由注册
  if (!isRouteRegistered.value && userStore.isLogin) {
    await handleDynamicRoutes(to, from, next, router)
    return
  }

  // 处理根路径跳转到首页
  if (userStore.isLogin && isRouteRegistered.value && handleRootPathRedirect(to, next)) {
    return
  }

  // 处理已知的匹配路由
  if (to.matched.length > 0) {
    setWorktab(to)
    setPageTitle(to)
    next()
    return
  }

  // 尝试刷新路由重新注册
  if (userStore.isLogin && !isRouteRegistered.value) {
    await handleDynamicRoutes(to, from, next, router)
    return
  }

  // 未匹配到路由，跳转到 404
  next(RoutesAlias.Exception404)
}

/**
 * 处理登录状态
 */
async function handleLoginStatus(
  to: RouteLocationNormalized,
  userStore: ReturnType<typeof useUserStore>,
  next: NavigationGuardNext
): Promise<boolean> {
  console.log('===== 登录状态检查开始 =====')
  console.log('当前路由:', to.path)
  console.log('登录状态:', userStore.isLogin)
  console.log('Token存在:', !!userStore.accessToken)
  console.log('Token长度:', userStore.accessToken ? userStore.accessToken.length : 0)
  
  // 检查localStorage中的持久化数据
  const localStorageUser = localStorage.getItem('user')
  console.log('LocalStorage用户数据:', localStorageUser ? '存在' : '不存在')
  
  if (localStorageUser) {
    try {
      const parsedUser = JSON.parse(localStorageUser)
      console.log('LocalStorage中的Token:', parsedUser.accessToken ? '存在' : '不存在')
    } catch (e) {
      console.error('解析LocalStorage数据失败:', e)
    }
  }
  
  // 如果用户未登录但有token，尝试恢复登录状态
  if (!userStore.isLogin && userStore.accessToken && to.path !== RoutesAlias.Login && !to.meta.noLogin) {
    console.log('开始尝试恢复登录状态...')
    try {
      // 手动测试一个带token的请求，看看是否能成功
      console.log('准备发送带token的请求...')
      
      const userInfo = await UserService.getUserInfo()
      console.log('获取用户信息成功:', !!userInfo)
      
      if (userInfo) {
        userStore.setUserInfo(userInfo)
        userStore.setLoginStatus(true)
        console.log('登录状态恢复成功')
        console.log('===== 登录状态检查结束 =====')
        return true
      }
    } catch (error) {
      console.error('恢复登录状态失败:', error)
      console.log('错误详情:', error instanceof Error ? error.message : String(error))
      console.log('错误栈:', error instanceof Error ? error.stack : undefined)
      // token无效，清除登录状态
      userStore.logOut()
    }
  } else if (!userStore.accessToken) {
    console.log('没有可用的token')
  } else if (userStore.isLogin) {
    console.log('用户已登录')
  }
  
  // 常规登录状态检查
  if (!userStore.isLogin && to.path !== RoutesAlias.Login && !to.meta.noLogin) {
    console.log('用户未登录，重定向到登录页')
    userStore.logOut()
    next(RoutesAlias.Login)
    console.log('===== 登录状态检查结束 =====')
    return false
  }
  console.log('===== 登录状态检查结束 =====')
  return true
}

/**
 * 处理动态路由注册
 */
async function handleDynamicRoutes(
  to: RouteLocationNormalized,
  from: RouteLocationNormalized,
  next: NavigationGuardNext,
  router: Router
): Promise<void> {
  try {
    // 显示 loading 并标记 pending
    pendingLoading.value = true
    loadingService.showLoading()

    // 获取用户信息
    const userStore = useUserStore()
    const isRefresh = from.path === '/'
    if (isRefresh || !userStore.info || Object.keys(userStore.info).length === 0) {
      try {
        const data = await UserService.getUserInfo()
        userStore.setUserInfo(data)
      } catch (error) {
        console.error('获取用户信息失败', error)
      }
    }

    await getMenuData(router)

    // 处理根路径跳转
    if (handleRootPathRedirect(to, next)) {
      return
    }

    next({
      path: to.path,
      query: to.query,
      hash: to.hash,
      replace: true
    })
  } catch (error) {
    console.error('动态路由注册失败:', error)
    next('/exception/500')
  }
}

/**
 * 获取菜单数据
 */
async function getMenuData(router: Router): Promise<void> {
  try {
    if (useCommon().isFrontendMode.value) {
      await processFrontendMenu(router)
    } else {
      await processBackendMenu(router)
    }
  } catch (error) {
    handleMenuError(error)
    throw error
  }
}

/**
 * 处理前端控制模式的菜单逻辑
 */
async function processFrontendMenu(router: Router): Promise<void> {
  // 添加详细的菜单处理日志
  console.log('===== 开始处理前端菜单 =====')
  console.log('原始 asyncRoutes 数量:', asyncRoutes.length)

  // 打印原始 asyncRoutes 中的每个菜单，以便确认新加菜单是否正确加载
  console.log('原始 asyncRoutes 菜单列表:')
  asyncRoutes.forEach((route, index) => {
    console.log(`${index + 1}. ${String(route.meta?.title || route.name || '未命名菜单')}`)
  })

  const menuList = asyncRoutes.map((route) => menuDataToRouter(route))
  const userStore = useUserStore()
  const userInfo = userStore.info || {}
  const roles = Array.isArray(userInfo.roles) ? userInfo.roles : []

  if (!roles || roles.length === 0) {
    throw new Error('获取用户角色失败')
  }

  // 添加调试日志，查看过滤前后的菜单
  console.log('用户角色:', roles)
  console.log('转换后菜单数量:', menuList.length)

  // 打印所有菜单的名称和角色要求，便于调试
  console.log('转换后菜单详细配置:')
  menuList.forEach((menu, index) => {
    console.log(
      `${index + 1}. ${menu.meta.title || String(menu.name || '未命名')}: 角色需求 ${(menu.meta.roles || []).join(',') || '无'}, path: ${menu.path}`
    )
  })

  // 特别检查新加的导航菜单 - 简化版本
  console.log('\n--- 检查销存管理导航 ---')
  const inventoryMenu = menuList.find((menu) => menu.meta.title === '销存管理')
  if (inventoryMenu) {
    console.log(`销存管理菜单存在: 路径=${inventoryMenu.path}, 名称=${String(inventoryMenu.name || '未知')}`)
    console.log('组件配置: ' + String(inventoryMenu.component || '无'))
    console.log('子菜单数量: ' + (inventoryMenu.children?.length || 0))
  } else {
    console.log('销存管理菜单不存在!')
  }

  const filteredMenuList = filterMenuByRoles(menuList, roles)

  console.log('\n过滤后菜单数量:', filteredMenuList.length)
  console.log('过滤后菜单:')
  filteredMenuList.forEach((menu) => {
    console.log(`- ${menu.meta.title || String(menu.name || '未命名')}`)
  })

  // 简化的过滤后检查
  console.log('\n--- 检查过滤后的销存管理导航 ---')
  const filteredInventoryMenu = filteredMenuList.find((menu) => menu.meta.title === '销存管理')
  if (filteredInventoryMenu) {
    console.log('销存管理导航通过了角色过滤')
  } else {
    console.log('销存管理导航未通过角色过滤!')
  }

  // 添加延时以提升用户体验
  await new Promise((resolve) => setTimeout(resolve, LOADING_DELAY))

  await registerAndStoreMenu(router, filteredMenuList)
  console.log('===== 菜单处理完成 =====')
}

/**
 * 处理后端控制模式的菜单逻辑
 */
async function processBackendMenu(router: Router): Promise<void> {
  const { menuList } = await menuService.getMenuList()
  await registerAndStoreMenu(router, menuList)
}

/**
 * 递归过滤空菜单项
 */
function filterEmptyMenus(menuList: AppRouteRecord[]): AppRouteRecord[] {
  return menuList
    .filter((item) => {
      // 首先过滤掉被标记为隐藏的菜单项
      if (item.meta && item.meta.isHide) {
        return false
      }
      return true
    })
    .map((item) => {
      // 如果有子菜单，先递归过滤子菜单
      if (item.children && item.children.length > 0) {
        const filteredChildren = filterEmptyMenus(item.children)
        return {
          ...item,
          children: filteredChildren
        }
      }
      return item
    })
    .filter((item) => {
      // 过滤掉布局组件且没有子菜单的项
      const isEmptyLayoutMenu =
        item.component === RoutesAlias.Layout && (!item.children || item.children.length === 0)

      // 过滤掉组件为空字符串且没有子菜单的项
      const isEmptyComponentMenu =
        item.component === '' &&
        (!item.children || item.children.length === 0) &&
        item.meta.isIframe !== true

      return !(isEmptyLayoutMenu || isEmptyComponentMenu)
    })
}

/**
 * 注册路由并存储菜单数据
 */
async function registerAndStoreMenu(router: Router, menuList: AppRouteRecord[]): Promise<void> {
  if (!isValidMenuList(menuList)) {
    throw new Error('获取菜单列表失败，请重新登录')
  }
  const menuStore = useMenuStore()
  // 递归过滤掉为空的菜单项
  const list = filterEmptyMenus(menuList)
  menuStore.setMenuList(list)
  registerDynamicRoutes(router, list)
  isRouteRegistered.value = true
  useWorktabStore().validateWorktabs(router)
}

/**
 * 处理菜单相关错误
 */
function handleMenuError(error: unknown): void {
  console.error('菜单处理失败:', error)
  useUserStore().logOut()
  throw error instanceof Error ? error : new Error('获取菜单列表失败，请重新登录')
}

/**
 * 根据角色过滤菜单
 */
const filterMenuByRoles = (menuList: AppRouteRecord[], roles: string[]): AppRouteRecord[] => {
  // 验证输入参数
  if (!Array.isArray(menuList)) {
    return []
  }
  
  // 获取用户信息和权限
  const userStore = useUserStore()
  const userInfo = userStore.info || {}
  
  // 解析用户权限，支持字符串(逗号分隔)或数组格式
  let userPermissions: string[] = []
  if ((userInfo as any)?.permissions) {
    if (typeof (userInfo as any).permissions === 'string') {
      userPermissions = (userInfo as any).permissions.includes(',')
        ? (userInfo as any).permissions.split(',')
        : [(userInfo as any).permissions]
    } else if (Array.isArray((userInfo as any).permissions)) {
      userPermissions = [...((userInfo as any).permissions || [])]
    }
  }

  // 确保roles不为undefined
  const safeRoles = Array.isArray(roles) ? roles : []

  // 递归过滤菜单项的函数
  const filterMenuItem = (item: AppRouteRecord): AppRouteRecord | null => {
    // 创建新的AppRouteRecord对象，确保所有必需属性都存在
    const filteredItem: AppRouteRecord = {
      ...item,
      meta: { ...(item.meta || {}) },
      children: []
    }
    
    // 检查是否超级管理员，超级管理员拥有所有权限
    const isSuperAdmin = safeRoles.includes('R_SUPER')
    
    // 检查路由定义的角色权限
    const itemMeta = filteredItem.meta || {}
    const itemRoles: string[] = Array.isArray(itemMeta.roles) ? itemMeta.roles : []
    const hasRolePermission = itemRoles.length === 0 || itemRoles.some((role) => safeRoles.includes(role))
    
    // 检查用户实际拥有的菜单权限（使用路由name作为权限标识）
    const menuName = typeof filteredItem.name === 'string' ? filteredItem.name : ''
    const hasMenuPermission = !menuName || userPermissions.includes(menuName)
    
    // 严格的权限控制：如果不是超级管理员，则必须同时满足角色权限和菜单权限
    const canShow = isSuperAdmin || (hasRolePermission && hasMenuPermission)
    
    // 设置isHide标志
    if (filteredItem.meta) {
      filteredItem.meta.isHide = !canShow
    }

    // 递归处理子菜单
    if (item.children && Array.isArray(item.children) && item.children.length > 0) {
      const filteredChildren = item.children
        .map(child => filterMenuItem(child))
        .filter((child): child is AppRouteRecord => child !== null)
      
      filteredItem.children = filteredChildren
      
      // 如果没有子菜单且当前菜单项没有权限，则过滤掉
      if (filteredChildren.length === 0 && !canShow) {
        return null
      }
    } else {
      // 如果是叶子节点且没有权限，则过滤掉
      if (!canShow) {
        return null
      }
    }

    return filteredItem
  }

  // 过滤并返回有权限的菜单项
  return menuList
    .map(item => filterMenuItem(item))
    .filter((item): item is AppRouteRecord => item !== null)
}

/**
 * 验证菜单列表是否有效
 */
function isValidMenuList(menuList: AppRouteRecord[]): boolean {
  return Array.isArray(menuList) && menuList.length > 0
}

/**
 * 重置路由相关状态
 */
export function resetRouterState(): void {
  isRouteRegistered.value = false
  const menuStore = useMenuStore()
  menuStore.removeAllDynamicRoutes()
  menuStore.setMenuList([])
}

/**
 * 处理根路径跳转到首页
 */
function handleRootPathRedirect(to: RouteLocationNormalized, next: NavigationGuardNext): boolean {
  if (to.path === '/') {
    const { homePath } = useCommon()
    if (homePath.value) {
      next({ path: homePath.value, replace: true })
      return true
    }
  }
  return false
}
