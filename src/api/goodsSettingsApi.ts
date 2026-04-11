// 商品设置相关API
export const getBasicSettings = async () => {
  // 模拟API调用
  return {
    defaultCategory: '',
    defaultStatus: 1,
    enableStockWarning: true,
    stockWarningValue: 10,
    priceDecimalPlaces: 2
  }
}

export const updateBasicSettings = async (data: any) => {
  // 模拟API调用
  return { success: true }
}