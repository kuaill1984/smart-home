// 采购对账相关API
export const queryPurchaseList = async (params) => {
    // 模拟API调用
    return {
        data: [
            {
                id: 1,
                purchaseNo: 'PO2024001',
                supplierName: '供应商A',
                amount: 1500,
                date: '2024-01-01',
                status: '已完成'
            },
            {
                id: 2,
                purchaseNo: 'PO2024002',
                supplierName: '供应商B',
                amount: 3000,
                date: '2024-01-03',
                status: '进行中'
            }
        ],
        total: 2
    };
};
// 采购对账相关API方法
export const getPurchaseReconciliationList = async (params) => {
    // 模拟API调用
    return {
        data: [
            {
                id: 1,
                supplierName: '供应商A',
                reconciliationPeriod: '2024-01-01至2024-01-31',
                totalAmount: 20000,
                paidAmount: 15000,
                unpaidAmount: 5000,
                status: '已对账',
                createTime: '2024-02-01 11:00:00'
            },
            {
                id: 2,
                supplierName: '供应商B',
                reconciliationPeriod: '2024-01-01至2024-01-31',
                totalAmount: 30000,
                paidAmount: 30000,
                unpaidAmount: 0,
                status: '已完成',
                createTime: '2024-02-02 15:30:00'
            },
            {
                id: 3,
                supplierName: '供应商C',
                reconciliationPeriod: '2024-01-01至2024-01-31',
                totalAmount: 12000,
                paidAmount: 0,
                unpaidAmount: 12000,
                status: '未对账',
                createTime: '2024-02-03 10:15:00'
            }
        ],
        total: 3
    };
};
export const addPurchaseReconciliation = async (data) => {
    // 模拟API调用
    return {
        success: true,
        message: '新增成功'
    };
};
export const updatePurchaseReconciliation = async (data) => {
    // 模拟API调用
    return {
        success: true,
        message: '更新成功'
    };
};
//# sourceMappingURL=purchaseApi.js.map