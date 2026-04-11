import { ref, nextTick } from 'vue'; // 引入 Vue 响应式 ref 和 nextTick 函数
import NProgress from 'nprogress'; // 引入 NProgress 进度条库
import { useSettingStore } from '@/store/modules/setting'; // 引入设置状态管理模块
import { useUserStore } from '@/store/modules/user'; // 引入用户状态管理模块
import { useMenuStore } from '@/store/modules/menu'; // 引入菜单状态管理模块
import { setWorktab } from '@/utils/navigation'; // 引入设置工作标签页函数
import { setPageTitle, setSystemTheme } from '../utils/utils'; // 引入设置页面标题和系统主题函数
import { menuService } from '@/api/menuApi'; // 引入菜单 API 服务
import { registerDynamicRoutes } from '../utils/registerRoutes'; // 引入注册动态路由函数
import { RoutesAlias } from '../routesAlias'; // 引入路由别名定义
import { menuDataToRouter } from '../utils/menuToRouter'; // 引入菜单数据转换为路由配置函数
import { asyncRoutes } from '../routes/asyncRoutes'; // 引入异步路由配置
import { loadingService } from '@/utils/ui'; // 引入加载服务
import { useCommon } from '@/composables/useCommon'; // 引入通用函数组合式 API
import { useWorktabStore } from '@/store/modules/worktab'; // 引入工作标签页状态管理模块
import { UserService } from '@/api/usersApi'; // 引入用户 API 服务
// 前端权限模式 loading 关闭延时，提升用户体验
const LOADING_DELAY = 100;
// 是否已注册动态路由
const isRouteRegistered = ref(false);
// 跟踪是否需要关闭 loading
const pendingLoading = ref(false);
/**
 * 设置路由全局前置守卫
 */
export function setupBeforeEachGuard(router) {
    router.beforeEach(async (to, from, next) => {
        try {
            await handleRouteGuard(to, from, next, router);
        }
        catch (error) {
            console.error('路由守卫处理失败:', error);
            next('/exception/500');
        }
    });
    // 设置后置守卫以关闭 loading 和进度条
    setupAfterEachGuard(router);
}
/**
 * 设置路由全局后置守卫
 */
function setupAfterEachGuard(router) {
    router.afterEach(() => {
        // 关闭进度条
        const settingStore = useSettingStore();
        if (settingStore.showNprogress) {
            NProgress.done();
        }
        // 关闭 loading 效果
        if (pendingLoading.value) {
            nextTick(() => {
                loadingService.hideLoading();
                pendingLoading.value = false;
            });
        }
    });
}
/**
 * 处理路由守卫逻辑
 */
async function handleRouteGuard(to, from, next, router) {
    const settingStore = useSettingStore();
    const userStore = useUserStore();
    // 处理进度条
    if (settingStore.showNprogress) {
        NProgress.start();
    }
    // 设置系统主题
    setSystemTheme(to);
    // 处理登录状态
    if (!(await handleLoginStatus(to, userStore, next))) {
        return;
    }
    // 处理动态路由注册
    if (!isRouteRegistered.value && userStore.isLogin) {
        await handleDynamicRoutes(to, from, next, router);
        return;
    }
    // 处理根路径跳转到首页
    if (userStore.isLogin && isRouteRegistered.value && handleRootPathRedirect(to, next)) {
        return;
    }
    // 处理已知的匹配路由
    if (to.matched.length > 0) {
        setWorktab(to);
        setPageTitle(to);
        next();
        return;
    }
    // 尝试刷新路由重新注册
    if (userStore.isLogin && !isRouteRegistered.value) {
        await handleDynamicRoutes(to, from, next, router);
        return;
    }
    // 未匹配到路由，跳转到 404
    next(RoutesAlias.Exception404);
}
/**
 * 处理登录状态
 */
async function handleLoginStatus(to, userStore, next) {
    if (!userStore.isLogin && to.path !== RoutesAlias.Login && !to.meta.noLogin) {
        userStore.logOut();
        next(RoutesAlias.Login);
        return false;
    }
    return true;
}
/**
 * 处理动态路由注册
 */
async function handleDynamicRoutes(to, from, next, router) {
    try {
        // 显示 loading 并标记 pending
        pendingLoading.value = true;
        loadingService.showLoading();
        // 获取用户信息
        const userStore = useUserStore();
        const isRefresh = from.path === '/';
        if (isRefresh || !userStore.info || Object.keys(userStore.info).length === 0) {
            try {
                const data = await UserService.getUserInfo();
                userStore.setUserInfo(data);
            }
            catch (error) {
                console.error('获取用户信息失败', error);
            }
        }
        await getMenuData(router);
        // 处理根路径跳转
        if (handleRootPathRedirect(to, next)) {
            return;
        }
        next({
            path: to.path,
            query: to.query,
            hash: to.hash,
            replace: true
        });
    }
    catch (error) {
        console.error('动态路由注册失败:', error);
        next('/exception/500');
    }
}
/**
 * 获取菜单数据
 */
async function getMenuData(router) {
    try {
        if (useCommon().isFrontendMode.value) {
            await processFrontendMenu(router);
        }
        else {
            await processBackendMenu(router);
        }
    }
    catch (error) {
        handleMenuError(error);
        throw error;
    }
}
/**
 * 处理前端控制模式的菜单逻辑
 */
async function processFrontendMenu(router) {
    // 添加详细的菜单处理日志
    console.log('===== 开始处理前端菜单 =====');
    console.log('原始 asyncRoutes 数量:', asyncRoutes.length);
    // 打印原始 asyncRoutes 中的每个菜单，以便确认新加菜单是否正确加载
    console.log('原始 asyncRoutes 菜单列表:');
    asyncRoutes.forEach((route, index) => {
        console.log(`${index + 1}. ${String(route.meta?.title || route.name || '未命名菜单')}`);
    });
    const menuList = asyncRoutes.map((route) => menuDataToRouter(route));
    const userStore = useUserStore();
    const roles = userStore.info.roles;
    if (!roles) {
        throw new Error('获取用户角色失败');
    }
    // 添加调试日志，查看过滤前后的菜单
    console.log('用户角色:', roles);
    console.log('转换后菜单数量:', menuList.length);
    // 打印所有菜单的名称和角色要求，便于调试
    console.log('转换后菜单详细配置:');
    menuList.forEach((menu, index) => {
        console.log(`${index + 1}. ${menu.meta?.title || String(menu.name)}: 角色需求 ${menu.meta?.roles?.join(',') || '无'}, path: ${menu.path}`);
    });
    // 特别检查新加的导航菜单 - 简化版本
    console.log('\n--- 检查销存管理导航 ---');
    const inventoryMenu = menuList.find((menu) => menu.meta?.title === '销存管理');
    if (inventoryMenu) {
        console.log(`销存管理菜单存在: 路径=${inventoryMenu.path}, 名称=${String(inventoryMenu.name)}`);
        console.log('组件配置: ' + inventoryMenu.component);
        console.log('子菜单数量: ' + (inventoryMenu.children?.length || 0));
    }
    else {
        console.log('销存管理菜单不存在!');
    }
    const filteredMenuList = filterMenuByRoles(menuList, roles);
    console.log('\n过滤后菜单数量:', filteredMenuList.length);
    console.log('过滤后菜单:');
    filteredMenuList.forEach((menu) => {
        console.log(`- ${menu.meta?.title || String(menu.name)}`);
    });
    // 简化的过滤后检查
    console.log('\n--- 检查过滤后的销存管理导航 ---');
    const filteredInventoryMenu = filteredMenuList.find((menu) => menu.meta?.title === '销存管理');
    if (filteredInventoryMenu) {
        console.log('销存管理导航通过了角色过滤');
    }
    else {
        console.log('销存管理导航未通过角色过滤!');
    }
    // 添加延时以提升用户体验
    await new Promise((resolve) => setTimeout(resolve, LOADING_DELAY));
    await registerAndStoreMenu(router, filteredMenuList);
    console.log('===== 菜单处理完成 =====');
}
/**
 * 处理后端控制模式的菜单逻辑
 */
async function processBackendMenu(router) {
    const { menuList } = await menuService.getMenuList();
    await registerAndStoreMenu(router, menuList);
}
/**
 * 递归过滤空菜单项
 */
function filterEmptyMenus(menuList) {
    return menuList
        .map((item) => {
        // 如果有子菜单，先递归过滤子菜单
        if (item.children && item.children.length > 0) {
            const filteredChildren = filterEmptyMenus(item.children);
            return {
                ...item,
                children: filteredChildren
            };
        }
        return item;
    })
        .filter((item) => {
        // 过滤掉布局组件且没有子菜单的项
        const isEmptyLayoutMenu = item.component === RoutesAlias.Layout && (!item.children || item.children.length === 0);
        // 过滤掉组件为空字符串且没有子菜单的项
        const isEmptyComponentMenu = item.component === '' &&
            (!item.children || item.children.length === 0) &&
            item.meta.isIframe !== true;
        return !(isEmptyLayoutMenu || isEmptyComponentMenu);
    });
}
/**
 * 注册路由并存储菜单数据
 */
async function registerAndStoreMenu(router, menuList) {
    if (!isValidMenuList(menuList)) {
        throw new Error('获取菜单列表失败，请重新登录');
    }
    const menuStore = useMenuStore();
    // 递归过滤掉为空的菜单项
    const list = filterEmptyMenus(menuList);
    menuStore.setMenuList(list);
    registerDynamicRoutes(router, list);
    isRouteRegistered.value = true;
    useWorktabStore().validateWorktabs(router);
}
/**
 * 处理菜单相关错误
 */
function handleMenuError(error) {
    console.error('菜单处理失败:', error);
    useUserStore().logOut();
    throw error instanceof Error ? error : new Error('获取菜单列表失败，请重新登录');
}
/**
 * 根据角色过滤菜单
 */
const filterMenuByRoles = (menu, roles) => {
    // 获取用户信息，包含实际的菜单权限
    const userStore = useUserStore();
    const userInfo = userStore.info;
    
    // 解析用户权限，支持字符串(逗号分隔)或数组格式
    let userPermissions = [];
    if (userInfo?.permissions) {
        if (typeof userInfo.permissions === 'string') {
            userPermissions = userInfo.permissions.includes(',')
                ? userInfo.permissions.split(',')
                : [userInfo.permissions];
        } else if (Array.isArray(userInfo.permissions)) {
            userPermissions = [...userInfo.permissions];
        }
    }

    return menu.reduce((acc, item) => {
        // 检查是否超级管理员，超级管理员拥有所有权限
        const isSuperAdmin = roles?.includes('R_SUPER');
        
        // 检查路由定义的角色权限
        const itemRoles = item.meta?.roles;
        const hasRolePermission = !itemRoles || itemRoles.some((role) => roles?.includes(role));
        
        // 调试日志：记录每个菜单项的权限检查结果
        console.log(`菜单权限检查: ${item.meta?.title || item.name}`);
        console.log(`- 菜单名称: ${item.name}`);
        console.log(`- 用户角色: ${roles?.join(', ')}`);
        console.log(`- 拥有角色权限: ${hasRolePermission}`);
        
        // 基于角色的权限控制：如果是超级管理员或满足角色权限要求，则显示菜单
        const canShow = isSuperAdmin || hasRolePermission;

        if (canShow) {
            const filteredItem = { ...item };
            if (filteredItem.children?.length) {
                filteredItem.children = filterMenuByRoles(filteredItem.children, roles);
                // 如果子菜单为空且不是叶子节点，则不显示该菜单
                if (filteredItem.children.length === 0 && !item.meta?.isLeaf) {
                    return acc;
                }
            }
            acc.push(filteredItem);
        }
        return acc;
    }, []);
};
/**
 * 验证菜单列表是否有效
 */
function isValidMenuList(menuList) {
    return Array.isArray(menuList) && menuList.length > 0;
}
/**
 * 重置路由相关状态
 */
export function resetRouterState() {
    isRouteRegistered.value = false;
    const menuStore = useMenuStore();
    menuStore.removeAllDynamicRoutes();
    menuStore.setMenuList([]);
}
/**
 * 处理根路径跳转到首页
 */
function handleRootPathRedirect(to, next) {
    if (to.path === '/') {
        const { homePath } = useCommon();
        if (homePath.value) {
            next({ path: homePath.value, replace: true });
            return true;
        }
    }
    return false;
}
//# sourceMappingURL=beforeEach.js.map