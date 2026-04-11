// 单位相关API
export const queryUnitList = async () => {
    // 模拟API调用
    return {
        data: [
            {
                id: 1,
                name: '个',
                symbol: '个',
                description: '基本数量单位'
            },
            {
                id: 2,
                name: '千克',
                symbol: 'kg',
                description: '重量单位'
            }
        ]
    };
};
export const saveUnit = async (data) => {
    // 模拟API调用
    return { success: true };
};
export const updateUnit = async (data) => {
    // 模拟API调用
    return { success: true };
};
export const deleteUnit = async (id) => {
    // 模拟API调用
    return { success: true };
};
//# sourceMappingURL=unitApi.js.map