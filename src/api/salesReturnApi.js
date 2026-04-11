// 销售退货相关API
export const querySalesReturnList = async (params) => {
    // 模拟API调用
    return {
        data: [
            {
                id: 1,
                returnNo: 'SR2024001',
                originalOrderNo: 'SO2024001',
                customerName: '客户A',
                amount: 200,
                date: '2024-01-02',
                status: '已完成',
                reason: '商品不符合要求'
            },
            {
                id: 2,
                returnNo: 'SR2024002',
                originalOrderNo: 'SO2024002',
                customerName: '客户B',
                amount: 500,
                date: '2024-01-04',
                status: '进行中',
                reason: '客户改变需求'
            }
        ],
        total: 2
    };
};
//# sourceMappingURL=salesReturnApi.js.map