// 工序相关API
export const queryProcessList = async (params) => {
    // 模拟API调用
    return {
        data: [
            {
                id: 1,
                processNo: 'PROC2024001',
                productionNo: 'PROD2024001',
                processName: '工序A',
                personInCharge: '张三',
                time: '2024-01-01',
                status: '已完成',
                remark: '正常完成'
            },
            {
                id: 2,
                processNo: 'PROC2024002',
                productionNo: 'PROD2024002',
                processName: '工序B',
                personInCharge: '李四',
                time: '2024-01-03',
                status: '进行中',
                remark: '按计划进行'
            }
        ],
        total: 2
    };
};
//# sourceMappingURL=processApi.js.map