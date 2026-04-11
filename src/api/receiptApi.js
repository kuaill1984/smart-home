// 收款相关API
export const queryReceiptList = async (params) => {
    // 模拟API调用
    return {
        data: [
            {
                id: 1,
                receiptNo: 'RC2024001',
                customerName: '客户A',
                amount: 1000,
                date: '2024-01-01',
                paymentMethod: '银行转账',
                remark: '货款'
            },
            {
                id: 2,
                receiptNo: 'RC2024002',
                customerName: '客户B',
                amount: 2000,
                date: '2024-01-02',
                paymentMethod: '现金',
                remark: '预付款'
            }
        ],
        total: 2
    };
};
//# sourceMappingURL=receiptApi.js.map