// 品牌相关API
export const queryBrandList = async () => {
  // 模拟API调用
  return {
    data: [
      {
        id: 1,
        name: '品牌A',
        logo: '',
        description: '知名品牌'
      },
      {
        id: 2,
        name: '品牌B',
        logo: '',
        description: '优质品牌'
      }
    ]
  }
}

export const saveBrand = async (data: any) => {
  // 模拟API调用
  return { success: true }
}

export const updateBrand = async (data: any) => {
  // 模拟API调用
  return { success: true }
}

export const deleteBrand = async (id: number) => {
  // 模拟API调用
  return { success: true }
}