// 门店控制器
import { Op } from 'sequelize';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// 获取当前文件的目录路径（ES模块中替代__dirname）
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 存储文件路径
const STORES_FILE = path.join(__dirname, '../../stores_data.json');

// 加载门店数据
let stores = [];
let nextId = 1;

// 初始化时从文件加载数据
function loadStoresData() {
  try {
    if (fs.existsSync(STORES_FILE)) {
      const data = fs.readFileSync(STORES_FILE, 'utf8');
      const parsedData = JSON.parse(data);
      stores = parsedData.stores || [];
      nextId = parsedData.nextId || 1;
      console.log('门店数据加载成功，共加载', stores.length, '个门店');
    }
  } catch (error) {
    console.error('加载门店数据失败:', error);
    stores = [];
    nextId = 1;
  }
}

// 保存门店数据到文件
function saveStoresData() {
  try {
    const dataToSave = { stores, nextId };
    fs.writeFileSync(STORES_FILE, JSON.stringify(dataToSave, null, 2), 'utf8');
    console.log('门店数据保存成功');
  } catch (error) {
    console.error('保存门店数据失败:', error);
  }
}

// 初始化加载数据
loadStoresData();

// 提供获取所有门店数据的方法
export function getStores() { return stores; }

class StoreController {
  // 获取集团下的门店列表
  static async getStoreList(req, res) {
    try {
      const { id: groupId } = req.params;
      const { page = 1, pageSize = 10, storeName } = req.query;
      
      // 筛选该集团下的门店
      let filteredStores = stores.filter(store => store.groupId === parseInt(groupId));
      
      // 按门店名称搜索
      if (storeName) {
        filteredStores = filteredStores.filter(store => 
          store.storeName.includes(storeName) || store.hotelName.includes(storeName)
        );
      }
      
      // 分页处理
      const offset = (page - 1) * pageSize;
      const limit = parseInt(pageSize, 10);
      const paginatedStores = filteredStores.slice(offset, offset + limit);
      
      res.json({
        code: 200,
        msg: '获取成功',
        data: {
          list: paginatedStores,
          total: filteredStores.length,
          page: parseInt(page, 10),
          pageSize: limit
        }
      });
    } catch (error) {
      console.error('获取门店列表失败:', error);
      res.status(500).json({
        code: 500,
        msg: '获取失败',
        error: error.message
      });
    }
  }

  // 获取门店详情
  static async getStoreDetail(req, res) {
    try {
      const { id } = req.params;
      const store = stores.find(s => s.id === parseInt(id));
      
      if (!store) {
        return res.status(404).json({
          code: 404,
          msg: '门店不存在'
        });
      }
      
      res.json({
        code: 200,
        msg: '获取成功',
        data: store
      });
    } catch (error) {
      console.error('获取门店详情失败:', error);
      res.status(500).json({
        code: 500,
        msg: '获取失败',
        error: error.message
      });
    }
  }

  // 创建门店
  static async createStore(req, res) {
    try {
      const { id: groupId } = req.params;
      const { hotelName, storeName, address, phone, manager, description } = req.body;
      
      // 验证必填字段
      if (!hotelName || !storeName || !address) {
        return res.status(400).json({
          code: 400,
          msg: '酒店名称、门店名称和地址为必填项'
        });
      }
      
      // 创建新门店
      const newStore = {
        id: nextId++,
        groupId: parseInt(groupId),
        hotelName,
        storeName,
        address,
        phone: phone || '',
        manager: manager || '',
        description: description || '',
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      stores.push(newStore);
      
      // 保存数据到文件
      saveStoresData();
      
      res.json({
        code: 200,
        msg: '创建成功',
        data: newStore
      });
    } catch (error) {
      console.error('创建门店失败:', error);
      res.status(500).json({
        code: 500,
        msg: '创建失败',
        error: error.message
      });
    }
  }

  // 更新门店
  static async updateStore(req, res) {
    try {
      const { id } = req.params;
      const { hotelName, storeName, address, phone, manager, description } = req.body;
      
      // 查找门店
      const storeIndex = stores.findIndex(s => s.id === parseInt(id));
      if (storeIndex === -1) {
        return res.status(404).json({
          code: 404,
          msg: '门店不存在'
        });
      }
      
      // 更新门店信息
      stores[storeIndex] = {
        ...stores[storeIndex],
        hotelName: hotelName || stores[storeIndex].hotelName,
        storeName: storeName || stores[storeIndex].storeName,
        address: address || stores[storeIndex].address,
        phone: phone || stores[storeIndex].phone,
        manager: manager || stores[storeIndex].manager,
        description: description || stores[storeIndex].description,
        updatedAt: new Date()
      };
      
      // 保存数据到文件
      saveStoresData();
      
      res.json({
        code: 200,
        msg: '更新成功',
        data: stores[storeIndex]
      });
    } catch (error) {
      console.error('更新门店失败:', error);
      res.status(500).json({
        code: 500,
        msg: '更新失败',
        error: error.message
      });
    }
  }

  // 删除门店
  static async deleteStore(req, res) {
    try {
      const { id } = req.params;
      
      // 查找并删除门店
      const initialLength = stores.length;
      stores = stores.filter(s => s.id !== parseInt(id));
      
      if (stores.length === initialLength) {
        return res.status(404).json({
          code: 404,
          msg: '门店不存在'
        });
      }
      
      // 保存数据到文件
      saveStoresData();
      
      res.json({
        code: 200,
        msg: '删除成功'
      });
    } catch (error) {
      console.error('删除门店失败:', error);
      res.status(500).json({
        code: 500,
        msg: '删除失败',
        error: error.message
      });
    }
  }

  // 批量删除门店
  static async batchDeleteStores(req, res) {
    try {
      const { ids } = req.body;
      
      if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({
          code: 400,
          msg: '请选择要删除的门店'
        });
      }
      
      // 转换ID为数字并删除门店
      const idNumbers = ids.map(id => parseInt(id));
      const initialLength = stores.length;
      stores = stores.filter(s => !idNumbers.includes(s.id));
      
      if (stores.length === initialLength) {
        return res.status(404).json({
          code: 404,
          msg: '未找到要删除的门店'
        });
      }
      
      // 保存数据到文件
      saveStoresData();
      
      res.json({
        code: 200,
        msg: '批量删除成功'
      });
    } catch (error) {
      console.error('批量删除门店失败:', error);
      res.status(500).json({
        code: 500,
        msg: '批量删除失败',
        error: error.message
      });
    }
  }
}

// 导出getStores方法
StoreController.getStores = () => stores;

export default StoreController;