// 分类相关API
export const queryCategoryList = async () => {
    // 模拟API调用
    return {
        data: [
            {
                id: 1,
                name: '电子产品',
                parentId: 0,
                parentName: '',
                level: 1,
                sortOrder: 1,
                status: 1
            },
            {
                id: 2,
                name: '服装配饰',
                parentId: 0,
                parentName: '',
                level: 1,
                sortOrder: 2,
                status: 1
            }
        ]
    };
};
export const saveCategory = async (data) => {
    // 模拟API调用
    return { success: true };
};
export const updateCategory = async (data) => {
    // 模拟API调用
    return { success: true };
};
export const deleteCategory = async (id) => {
    // 模拟API调用
    return { success: true };
};
//# sourceMappingURL=categoryApi.js.map