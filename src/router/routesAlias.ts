/**
 * 路由别名，方便快速找到页面，同时可以用作路由跳转
 */
export enum RoutesAlias {
  // 布局容器相关路由别名
  Layout = '/index/index', // 布局容器
  // 认证相关路由别名
  Login = '/auth/login', // 登录
  Register = '/auth/register', // 注册
  ForgetPassword = '/auth/forget-password', // 忘记密码
  Exception403 = '/exception/403', // 403
  Exception404 = '/exception/404', // 404
  Exception500 = '/exception/500', // 500
  Dashboard = '/dashboard/console', // 工作台
  Analysis = '/dashboard/analysis', // 分析页
  Ecommerce = '/dashboard/ecommerce', // 电子商务
  //模版中心相关路由别名
  Cards = '/template/cards', // 卡片
  Banners = '/template/banners', // 横幅
  Charts = '/template/charts', // 图表
  Map = '/template/map', // 地图
  Calendar = '/template/calendar', // 日历
  Pricing = '/template/pricing', // 定价
  //顶部导航相关路由别名
  Chat = '/template/chat', // 聊天
  UserCenter = '/system/user-center', // 用户中心
  Menu = '/system/menu', // 菜单
  Server = '/safeguard/server', // 服务器
  ChangeLog = '/change/log', // 更新日志
  Document = '/system/document/index', // 官方文档
  ExamplesTabs = '/examples/tabs', // 标签页
  ExamplesTablesBasic = '/examples/tables/basic', // 基础表格示例
  ExamplesTables = '/examples/tables', // 高级表格示例
  ExamplesTablesTree = '/examples/tables/tree', // 左右布局表格示例
  ExamplesSearchBar = '/examples/forms/search-bar', // 搜索表单示例
  // 客房状态相关路由别名
  RoomStatus = '/room-status/room-status/index', // 房间状态
  GatewayStatus = '/room-status/gateway-status/index', // 网关状态
  // 销存管理相关路由别名
  SalesList = '/inventory/sales-list/index', // 销售清单
  SalesReturn = '/inventory/sales-return/index', // 销售退货
  PurchaseList = '/inventory/purchase-list/index', // 采购清单
  PurchaseReturn = '/inventory/purchase-return/index', // 采购退货
  SalesReconciliation = '/inventory/sales-reconciliation/index', // 销售对账
  PurchaseReconciliation = '/inventory/purchase-reconciliation/index', // 采购对账
  // 财务管理相关路由别名
  ReceiptList = '/finance/receipt-list/index', // 收款清单
  RefundList = '/finance/refund-list/index', // 退款清单
  // 生产管理相关路由别名
  ProductionList = '/production/production-list/index', // 生产清单
  ProcessList = '/production/process-list/index', // 工序清单
  // 商品管理相关路由别名
  GoodsList = '/goods/goods-list', // 商品列表
  MaterialList = '/goods/material-list', // 材料列表
  OutboundManagement = '/goods/outbound-management', // 出库管理
  InboundManagement = '/goods/inbound-management', // 入库管理
  GoodsSettings = '/goods/goods-settings' // 商品设置
}
