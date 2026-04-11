// 采购退货相关API
export const queryPurchaseReturnList = async (params) => {
    // 模拟API调用
    return {
        data: [
            {
                id: 1,
                returnNo: 'PR2024001',
                originalPurchaseNo: 'PO2024001',
                supplierName: '供应商A',
                amount: 500,
                date: '2024-01-02',
                status: '已完成',
                reason: '商品质量问题'
            },
            {
                id: 2,
                returnNo: 'PR2024002',
                originalPurchaseNo: 'PO2024002',
                supplierName: '供应商B',
                amount: 1000,
                date: '2024-01-04',
                status: '进行中',
                reason: '库存过多'
            }
        ],
        total: 2
    };
};
//# sourceMappingURL=purchaseReturnApi.js.map