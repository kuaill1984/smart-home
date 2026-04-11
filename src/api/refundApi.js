// 退款相关API
export const queryRefundList = async (params) => {
    // 模拟API调用
    return {
        data: [
            {
                id: 1,
                refundNo: 'RF2024001',
                customerName: '客户A',
                amount: 200,
                date: '2024-01-02',
                status: '已完成',
                reason: '商品质量问题'
            },
            {
                id: 2,
                refundNo: 'RF2024002',
                customerName: '客户B',
                amount: 500,
                date: '2024-01-04',
                status: '进行中',
                reason: '订单取消'
            }
        ],
        total: 2
    };
};
//# sourceMappingURL=refundApi.js.map