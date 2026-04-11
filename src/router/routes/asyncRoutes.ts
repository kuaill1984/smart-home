import { RoutesAlias } from '../routesAlias'
import { AppRouteRecord } from '@/types/router'
// import { WEB_LINKS } from '@/utils/constants'
import { StorageConfig } from '@/utils/storage/storage-config'

/**
 * 菜单列表、异步路由
 *
 * 支持两种模式:
 * 前端静态配置 - 直接使用本文件中定义的路由配置
 * 后端动态配置 - 后端返回菜单数据，前端解析生成路由
 *
 * 菜单标题（title）:
 * 可以是 i18n 的 key，也可以是字符串，比如：'用户列表'
 *
 * 注意事项：
 * 1、RoutesAlias.Layout 指向的是布局容器，后端返回的菜单数据中，component 字段需要指向 /index/index
 * 2、path、name 不要和动态路由冲突，否则会导致路由冲突无法访问
 */
export const asyncRoutes: AppRouteRecord[] = [
  // 客房状态一级菜单 - 所有状态组件已移至独立目录
  {
    name: 'RoomStatusMenu',
    path: '/room-status',
    component: RoutesAlias.Layout,
    meta: {
      title: '客房状态',
      icon: '&#xe739;', // 使用状态相关图标
      roles: ['R_SUPER', 'R_ADMIN'] // 角色权限控制
    },
    children: [
      {
        path: 'room-status',
        name: 'RoomStatus',
        component: '/room-status/room-status/index',
        meta: {
          title: '房间状态',
          keepAlive: false,
          activePath: '/room-status/room-status'
        }
      },
      {
        path: 'gateway-status',
        name: 'GatewayStatus',
        component: '/room-status/gateway-status/index',
        meta: {
          title: '网关状态',
          keepAlive: false
          //activePath: '/room-status/gateway-status'
        }
      },
      {
        path: 'device-status',
        name: 'DeviceStatus',
        component: '/room-status/device-status/index',
        meta: {
          title: '设备状态',
          keepAlive: false
          //activePath: '/room-status/device-status'
        }
      },
      {
        path: 'lock-status',
        name: 'LockStatus',
        component: '/room-status/lock-status/index',
        meta: {
          title: '门锁状态',
          keepAlive: false
          //activePath: '/room-status/lock-status'
        }
      }
    ]
  },

  // 客房管理一级菜单
  {
    path: '/room-management',
    name: 'Room',
    component: RoutesAlias.Layout,
    meta: {
      title: '客房管理',
      icon: '&#xe73a;', // 使用房间相关图标
      roles: ['R_SUPER', 'R_ADMIN'] // 角色权限控制
    },
    children: [
      {
        path: 'room-management',
        name: 'RoomManagement',
        component: '/room-management/room-management/index',
        meta: {
          title: '房间管理',
          keepAlive: false
        }
      },
      {
        path: 'gateway-management',
        name: 'GatewayManagement',
        component: '/room-management/gateway-management/index',
        meta: {
          title: '网关管理',
          keepAlive: false
        }
      },
      {
        path: 'device-management',
        name: 'DeviceManagement',
        component: '/room-management/device-management/index',
        meta: {
          title: '设备管理',
          keepAlive: false
        }
      },
      {
        path: 'lock-management',
        name: 'LockManagement',
        component: '/room-management/lock-management/index',
        meta: {
          title: '门锁管理',
          keepAlive: false
        }
      }
    ]
  },
  
  // 项目管理一级菜单
  {
    path: '/projects',
    name: 'Projects',
    component: RoutesAlias.Layout,
    meta: {
      title: '项目管理',
      icon: '&#xe739;', // 改用已确认有效的图标
      roles: ['R_SUPER', 'R_ADMIN'] // 角色权限控制
    },
    children: [
      {
        path: 'project-list',
        name: 'ProjectList',
        component: '/projects/project-list/index',
        meta: {
          title: '项目列表',
          keepAlive: false
        }
      },
      {
        path: 'group-list',
        name: 'GroupList',
        component: '/projects/group-list/index',
        meta: {
          title: '集团列表',
          keepAlive: false
        }
      }
    ]
  },
  
  // 销存管理一级菜单
  {
    path: '/inventory',
    name: 'Inventory',
    component: RoutesAlias.Layout,
    meta: {
      title: '销存管理',
      icon: '&#xe722;', // 使用库存相关图标
      roles: ['R_SUPER', 'R_ADMIN'] // 角色权限控制
    },
    children: [
      {
        path: 'sales-list',
        name: 'SalesList',
        component: RoutesAlias.SalesList,
        meta: {
          title: '销售清单',
          keepAlive: false
        }
      },
      {
        path: 'sales-return',
        name: 'SalesReturn',
        component: RoutesAlias.SalesReturn,
        meta: {
          title: '销售退货',
          keepAlive: false
        }
      },
      {
        path: 'purchase-list',
        name: 'PurchaseList',
        component: RoutesAlias.PurchaseList,
        meta: {
          title: '采购清单',
          keepAlive: false
        }
      },
      {
        path: 'purchase-return',
        name: 'PurchaseReturn',
        component: RoutesAlias.PurchaseReturn,
        meta: {
          title: '采购退货',
          keepAlive: false
        }
      },
      {
        path: 'sales-reconciliation',
        name: 'SalesReconciliation',
        component: RoutesAlias.SalesReconciliation,
        meta: {
          title: '销售对账',
          keepAlive: false
        }
      },
      {
        path: 'purchase-reconciliation',
        name: 'PurchaseReconciliation',
        component: RoutesAlias.PurchaseReconciliation,
        meta: {
          title: '采购对账',
          keepAlive: false
        }
      }
    ]
  },

  // 财务管理一级菜单
  {
    path: '/finance',
    name: 'Finance',
    component: RoutesAlias.Layout,
    meta: {
      title: '财务管理',
      icon: '&#xe724;', // 使用财务相关图标
      roles: ['R_SUPER', 'R_ADMIN'] // 角色权限控制
    },
    children: [
      {
        path: 'receipt-list',
        name: 'ReceiptList',
        component: RoutesAlias.ReceiptList,
        meta: {
          title: '收款清单',
          keepAlive: false
        }
      },
      {
        path: 'refund-list',
        name: 'RefundList',
        component: RoutesAlias.RefundList,
        meta: {
          title: '退款清单',
          keepAlive: false
        }
      }
    ]
  },

  // 生产管理一级菜单
  {
    path: '/production',
    name: 'Production',
    component: RoutesAlias.Layout,
    meta: {
      title: '生产管理',
      icon: '&#xe725;', // 使用生产相关图标
      roles: ['R_SUPER', 'R_ADMIN'] // 角色权限控制
    },
    children: [
      {
        path: 'production-list',
        name: 'ProductionList',
        component: RoutesAlias.ProductionList,
        meta: {
          title: '生产清单',
          keepAlive: false
        }
      },
      {
        path: 'process-list',
        name: 'ProcessList',
        component: RoutesAlias.ProcessList,
        meta: {
          title: '工序清单',
          keepAlive: false
        }
      }
    ]
  },

  // 商品管理一级菜单
  {
    path: '/goods',
    name: 'Goods',
    component: RoutesAlias.Layout,
    meta: {
      title: '商品管理',
      icon: '&#xe726;', // 使用商品相关图标
      roles: ['R_SUPER', 'R_ADMIN'] // 角色权限控制
    },
    children: [
      {
        path: 'goods-list',
        name: 'GoodsList',
        component: RoutesAlias.GoodsList,
        meta: {
          title: '商品列表',
          keepAlive: false
        }
      },
      {
        path: 'material-list',
        name: 'MaterialList',
        component: RoutesAlias.MaterialList,
        meta: {
          title: '材料列表',
          keepAlive: false
        }
      },
      {
        path: 'outbound-management',
        name: 'OutboundManagement',
        component: RoutesAlias.OutboundManagement,
        meta: {
          title: '出库管理',
          keepAlive: false
        }
      },
      {
        path: 'inbound-management',
        name: 'InboundManagement',
        component: RoutesAlias.InboundManagement,
        meta: {
          title: '入库管理',
          keepAlive: false
        }
      },
      {
        path: 'goods-settings',
        name: 'GoodsSettings',
        component: RoutesAlias.GoodsSettings,
        meta: {
          title: '商品设置',
          keepAlive: false
        }
      }
    ]
  },


  // 开放中心一级菜单
  {
    name: 'OpenCenter',
    path: '/open-center',
    component: RoutesAlias.Layout,
    meta: {
      title: '开放中心',
      icon: '&#xe750;', // 使用开放相关图标
      roles: ['R_SUPER', 'R_ADMIN'] // 角色权限控制
    },
    children: [
      {
        path: 'smart-device',
        name: 'SmartDevice',
        component: '/open-center/smart-device/index',
        meta: {
          title: '智能设备',
          keepAlive: false
        }
      },
      {
        path: 'firmware-management',
        name: 'FirmwareManagement',
        component: '/open-center/firmware-management/index',
        meta: {
          title: '固件管理',
          keepAlive: false
        }
      }
    ]
  },
  // 仪表大屏一级菜单
  {
    name: 'Dashboard',
    path: '/dashboard',
    component: RoutesAlias.Layout,
    meta: {
      title: '仪表大屏',
      icon: '&#xe721;',
      roles: ['R_SUPER', 'R_ADMIN'] // 角色权限控制
    },
    children: [
      {
        path: 'console',
        name: 'Console',
        component: RoutesAlias.Dashboard,
        meta: {
          title: 'menus.dashboard.console',
          keepAlive: false,
          fixedTab: true
        }
      },
      {
        path: 'analysis',
        name: 'Analysis',
        component: RoutesAlias.Analysis,
        meta: {
          title: 'menus.dashboard.analysis',
          keepAlive: false
        }
      },
      {
        path: 'ecommerce',
        name: 'Ecommerce',
        component: RoutesAlias.Ecommerce,
        meta: {
          title: 'menus.dashboard.ecommerce',
          keepAlive: false
        }
      }
    ]
  },
  // 模板管理一级菜单
  {
    path: '/template',
    name: 'Template',
    component: RoutesAlias.Layout,
    meta: {
      title: 'menus.template.title',
      icon: '&#xe860;'
    },
    children: [
      {
        path: 'cards',
        name: 'Cards',
        component: RoutesAlias.Cards,
        meta: {
          title: 'menus.template.cards',
          keepAlive: false
        }
      },
      {
        path: 'banners',
        name: 'Banners',
        component: RoutesAlias.Banners,
        meta: {
          title: 'menus.template.banners',
          keepAlive: false
        }
      },
      {
        path: 'charts',
        name: 'Charts',
        component: RoutesAlias.Charts,
        meta: {
          title: 'menus.template.charts',
          keepAlive: false
        }
      },
      {
        path: 'map',
        name: 'Map',
        component: RoutesAlias.Map,
        meta: {
          title: 'menus.template.map',
          keepAlive: true
        }
      },
      {
        path: 'chat',
        name: 'Chat',
        component: RoutesAlias.Chat,
        meta: {
          title: 'menus.template.chat',
          keepAlive: true
        }
      },
      {
        path: 'calendar',
        name: 'Calendar',
        component: RoutesAlias.Calendar,
        meta: {
          title: 'menus.template.calendar',
          keepAlive: true
        }
      },
      {
        path: 'pricing',
        name: 'Pricing',
        component: RoutesAlias.Pricing,
        meta: {
          title: 'menus.template.pricing',
          keepAlive: true,
          isFullPage: true // 是否全屏显示
        }
      }
    ]
  },
  // 组件管理一级菜单
  {
    path: '/widgets',
    name: 'Widgets',
    component: RoutesAlias.Layout,
    meta: {
      title: 'menus.widgets.title',
      icon: '&#xe81a;'
    },
    children: [
      {
        path: 'icon-list',
        name: 'IconList',
        component: '/widgets/icon-list/index',
        meta: {
          title: 'menus.widgets.iconList',
          keepAlive: true
        }
      },
      {
        path: 'icon-selector',
        name: 'IconSelector',
        component: '/widgets/icon-selector/index',
        meta: {
          title: 'menus.widgets.iconSelector',
          keepAlive: true
        }
      },
      {
        path: 'image-crop',
        name: 'ImageCrop',
        component: '/widgets/image-crop/index',
        meta: {
          title: 'menus.widgets.imageCrop',
          keepAlive: true
        }
      },
      {
        path: 'excel',
        name: 'Excel',
        component: '/widgets/excel/index',
        meta: {
          title: 'menus.widgets.excel',
          keepAlive: true
        }
      },
      {
        path: 'video',
        name: 'Video',
        component: '/widgets/video/index',
        meta: {
          title: 'menus.widgets.video',
          keepAlive: true
        }
      },
      {
        path: 'count-to',
        name: 'CountTo',
        component: '/widgets/count-to/index',
        meta: {
          title: 'menus.widgets.countTo',
          keepAlive: false
        }
      },
      {
        path: 'wang-editor',
        name: 'WangEditor',
        component: '/widgets/wang-editor/index',
        meta: {
          title: 'menus.widgets.wangEditor',
          keepAlive: true
        }
      },
      {
        path: 'watermark',
        name: 'Watermark',
        component: '/widgets/watermark/index',
        meta: {
          title: 'menus.widgets.watermark',
          keepAlive: true
        }
      },
      {
        path: 'context-menu',
        name: 'ContextMenu',
        component: '/widgets/context-menu/index',
        meta: {
          title: 'menus.widgets.contextMenu',
          keepAlive: true
        }
      },
      {
        path: 'qrcode',
        name: 'Qrcode',
        component: '/widgets/qrcode/index',
        meta: {
          title: 'menus.widgets.qrcode',
          keepAlive: true
        }
      },
      {
        path: 'drag',
        name: 'Drag',
        component: '/widgets/drag/index',
        meta: {
          title: 'menus.widgets.drag',
          keepAlive: true
        }
      },
      {
        path: 'text-scroll',
        name: 'TextScroll',
        component: '/widgets/text-scroll/index',
        meta: {
          title: 'menus.widgets.textScroll',
          keepAlive: true
        }
      },
      {
        path: 'fireworks',
        name: 'Fireworks',
        component: '/widgets/fireworks/index',
        meta: {
          title: 'menus.widgets.fireworks',
          keepAlive: true,
          showTextBadge: 'Hot'
        }
      },
      {
        path: '/outside/iframe/elementui',
        name: 'ElementUI',
        component: '/outside/iframe/index',
        meta: {
          title: 'menus.widgets.elementUI',
          keepAlive: false,
          link: 'https://element-plus.org/zh-CN/component/overview.html',
          isIframe: true,
          showBadge: true
        }
      }
    ]
  },
  // 示例页面一级菜单
  {
    path: '/examples',
    name: 'Examples',
    component: RoutesAlias.Layout,
    meta: {
      title: 'menus.examples.title',
      icon: '&#xe8d4;',
      showBadge: true
    },
    children: [
      {
        path: 'tabs',
        name: 'Tabs',
        component: RoutesAlias.ExamplesTabs,
        meta: {
          title: 'menus.examples.tabs'
        }
      },
      {
        path: 'tables/basic',
        name: 'TablesBasic',
        component: RoutesAlias.ExamplesTablesBasic,
        meta: {
          title: 'menus.examples.tablesBasic',
          keepAlive: true
        }
      },
      {
        path: 'tables',
        name: 'Tables',
        component: RoutesAlias.ExamplesTables,
        meta: {
          title: 'menus.examples.tables',
          keepAlive: true,
          showBadge: true
        }
      },
      {
        path: 'form/search-bar',
        name: 'SearchBar',
        component: RoutesAlias.ExamplesSearchBar,
        meta: {
          title: 'menus.examples.searchBar',
          keepAlive: true,
          showTextBadge: 'New'
        }
      },
      {
        path: 'tables/tree',
        name: 'TablesTree',
        component: RoutesAlias.ExamplesTablesTree,
        meta: {
          title: 'menus.examples.tablesTree',
          keepAlive: true
        }
      }
    ]
  },

  // 文章管理一级菜单
  {
    path: '/article',
    name: 'Article',
    component: RoutesAlias.Layout,
    meta: {
      title: 'menus.article.title',
      icon: '&#xe7ae;',
      roles: ['R_SUPER', 'R_ADMIN']
    },
    children: [
      {
        path: 'article-list',
        name: 'ArticleList',
        component: '/article/list/index',
        meta: {
          title: 'menus.article.articleList',
          keepAlive: true,
          authList: [
            {
              title: '新增',
              authMark: 'add'
            },
            {
              title: '编辑',
              authMark: 'edit'
            }
          ]
        }
      },
      {
        path: 'detail',
        name: 'ArticleDetail',
        component: '/article/detail/index',
        meta: {
          title: 'menus.article.articleDetail',
          isHide: true,
          keepAlive: true,
          activePath: '/article/article-list' // 激活菜单路径
        }
      },
      {
        path: 'comment',
        name: 'ArticleComment',
        component: '/article/comment/index',
        meta: {
          title: 'menus.article.comment',
          keepAlive: true
        }
      },
      {
        path: 'publish',
        name: 'ArticlePublish',
        component: '/article/publish/index',
        meta: {
          title: 'menus.article.articlePublish',
          keepAlive: true,
          authList: [
            {
              title: '发布',
              authMark: 'article/article-publish/add'
            }
          ]
        }
      }
    ]
  },

  // 安全管理一级菜单
  {
    path: '/safeguard',
    name: 'Safeguard',
    component: RoutesAlias.Layout,
    meta: {
      title: 'menus.safeguard.title',
      icon: '&#xe816;',
      keepAlive: false
    },
    children: [
      {
        path: 'server',
        name: 'SafeguardServer',
        component: RoutesAlias.Server,
        meta: {
          title: 'menus.safeguard.server',
          keepAlive: true
        }
      }
    ]
  },

  // 系统管理一级菜单
  {
    path: '/system',
    name: 'System',
    component: RoutesAlias.Layout,
    meta: {
      title: 'menus.system.title',
      icon: '&#xe7b9;',
      roles: ['R_SUPER', 'R_ADMIN']
    },
    children: [
      // 用户管理二级菜单
      {
        path: 'user',
        name: 'User',
        component: '/system/user/index',
        meta: {
          title: 'menus.system.user',
          keepAlive: true,
          roles: ['R_SUPER', 'R_ADMIN']
        }
      },
      // 角色管理二级菜单
      {
        path: 'role',
        name: 'Role',
        component: '/system/role/index',
        meta: {
          title: 'menus.system.role',
          keepAlive: true,
          roles: ['R_SUPER']
        }
      },
      // 用户中心二级菜单
      {
        path: 'user-center',
        name: 'UserCenter',
        component: RoutesAlias.UserCenter,
        meta: {
          title: 'menus.system.userCenter',
          isHide: false,
          keepAlive: true,
          isHideTab: true
        }
      },
      // 菜单管理二级菜单
      {
        path: 'menu',
        name: 'Menus',
        component: RoutesAlias.Menu,
        meta: {
          title: 'menus.system.menu',
          keepAlive: true,
          roles: ['R_SUPER'],
          authList: [
            {
              title: '新增',
              authMark: 'add'
            },
            {
              title: '编辑',
              authMark: 'edit'
            },
            {
              title: '删除',
              authMark: 'delete'
            }
          ]
        }
      },

      // 更新日志二级菜单
      {
        path: 'change-log', // 更新日志二级菜单
        name: 'ChangeLog', // 日志二级菜单名称
        component: '/system/change-log/index', // 相对路径，不包含../../views前缀和.vue后缀
        meta: {
          title: 'menus.system.changeLog',
          showTextBadge: 'v1.0.1', // 显示版本号
          keepAlive: false
        }
      },
    ]
  },
]
