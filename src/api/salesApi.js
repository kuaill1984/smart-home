// 销售相关API
export const querySalesList = async (params) => {
    // 模拟API调用
    return {
        data: [
            {
                id: 1,
                orderNo: 'SO2024001',
                customerName: '客户A',
                amount: 1000,
                date: '2024-01-01',
                status: '已完成'
            },
            {
                id: 2,
                orderNo: 'SO2024002',
                customerName: '客户B',
                amount: 2000,
                date: '2024-01-02',
                status: '进行中'
            }
        ],
        total: 2
    };
};
// 销售对账相关API方法
export const getSalesReconciliationList = async (params) => {
    // 模拟API调用
    return {
        data: [
            {
                id: 1,
                customerName: '客户A',
                reconciliationPeriod: '2024-01-01至2024-01-31',
                totalAmount: 15000,
                paidAmount: 10000,
                unpaidAmount: 5000,
                status: '已对账',
                createTime: '2024-02-01 10:00:00'
            },
            {
                id: 2,
                customerName: '客户B',
                reconciliationPeriod: '2024-01-01至2024-01-31',
                totalAmount: 25000,
                paidAmount: 25000,
                unpaidAmount: 0,
                status: '已完成',
                createTime: '2024-02-02 14:30:00'
            },
            {
                id: 3,
                customerName: '客户C',
                reconciliationPeriod: '2024-01-01至2024-01-31',
                totalAmount: 8000,
                paidAmount: 0,
                unpaidAmount: 8000,
                status: '未对账',
                createTime: '2024-02-03 09:15:00'
            }
        ],
        total: 3
    };
};
export const addSalesReconciliation = async (data) => {
    // 模拟API调用
    return {
        success: true,
        message: '新增成功'
    };
};
export const updateSalesReconciliation = async (data) => {
    // 模拟API调用
    return {
        success: true,
        message: '更新成功'
    };
};
//# sourceMappingURL=salesApi.js.map