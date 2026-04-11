// 生产相关API
export const queryProductionList = async (params) => {
    // 模拟API调用
    return {
        data: [
            {
                id: 1,
                productionNo: 'PROD2024001',
                productName: '产品A',
                plannedQuantity: 100,
                actualQuantity: 100,
                startDate: '2024-01-01',
                endDate: '2024-01-05',
                status: '已完成'
            },
            {
                id: 2,
                productionNo: 'PROD2024002',
                productName: '产品B',
                plannedQuantity: 200,
                actualQuantity: 150,
                startDate: '2024-01-03',
                endDate: '',
                status: '进行中'
            }
        ],
        total: 2
    };
};
//# sourceMappingURL=productionApi.js.map