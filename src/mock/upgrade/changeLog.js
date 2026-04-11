export const upgradeLogList = ref([
    {
        version: 'v1.0.1',
        title: '系统功能优化版本',
        date: new Date().toISOString().split('T')[0],
        detail: [
            '优化房间管理模块性能',
            '改进用户界面交互体验',
            '修复已知问题和提升系统稳定性',
            '增加自动获取版本号功能'
        ],
        remark: '系统功能完善更新'
    },
    {
        version: 'v1.0.0',
        title: '系统初始化版本',
        date: new Date().toISOString().split('T')[0],
        detail: [
            '完成系统基础架构搭建',
            '实现用户认证与权限管理',
            '开发房间管理核心功能',
            '创建房间状态监控模块'
        ],
        remark: '系统首次上线运行'
    }
]);
//# sourceMappingURL=changeLog.js.map
