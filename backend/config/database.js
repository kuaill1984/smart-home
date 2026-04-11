// 简单的内存数据存储系统
import dotenv from 'dotenv';
dotenv.config();

// 定义内存数据存储对象
class MemoryDatabase {
  constructor() {
    // 初始化所有数据模型的空数组
    this.data = {};
    
    // 用于生成自增ID的计数器
    this.counters = {};
  }
  
  // 获取所有记录
  findAll(modelName) {
    return Promise.resolve(this.data[modelName] || []);
  }
  
  // 根据ID获取记录
  findByPk(modelName, id) {
    const record = (this.data[modelName] || []).find(item => item.id === id);
    return Promise.resolve(record || null);
  }
  
  // 根据条件查找记录
  findOne(modelName, where) {
    const records = this.data[modelName] || [];
    const record = records.find(item => {
      return Object.entries(where).every(([key, value]) => item[key] === value);
    });
    return Promise.resolve(record || null);
  }
  
  // 创建新记录
  create(modelName, data) {
    if (!this.data[modelName]) {
      this.data[modelName] = [];
      this.counters[modelName] = 0;
    }
    
    const id = ++this.counters[modelName];
    const newRecord = {
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
      ...data
    };
    
    this.data[modelName].push(newRecord);
    return Promise.resolve(newRecord);
  }
  
  // 更新记录
  update(modelName, data, where) {
    const records = this.data[modelName] || [];
    let updatedCount = 0;
    
    records.forEach((item, index) => {
      const matches = Object.entries(where).every(([key, value]) => item[key] === value);
      if (matches) {
        this.data[modelName][index] = {
          ...item,
          ...data,
          updatedAt: new Date()
        };
        updatedCount++;
      }
    });
    
    return Promise.resolve([updatedCount]);
  }
  
  // 删除记录
  destroy(modelName, where) {
    const originalLength = (this.data[modelName] || []).length;
    this.data[modelName] = (this.data[modelName] || []).filter(item => {
      return !Object.entries(where).every(([key, value]) => item[key] === value);
    });
    
    const deletedCount = originalLength - this.data[modelName].length;
    return Promise.resolve(deletedCount);
  }
}

// 创建并导出内存数据库实例
const db = new MemoryDatabase();

// 模拟Sequelize的DataTypes
const DataTypes = {
  INTEGER: 'INTEGER',
  STRING: (length) => `STRING(${length})`,
  BOOLEAN: 'BOOLEAN',
  DATE: 'DATE',
  TEXT: 'TEXT',
  FLOAT: 'FLOAT',
  DECIMAL: (precision, scale) => ({ type: 'DECIMAL', precision, scale }),
  JSON: 'JSON',
  ARRAY: (type) => ({ type: 'ARRAY', of: type }),
  ENUM: (...values) => ({ type: 'ENUM', values })
};

// 模拟Sequelize的Model类
class Model {
  // 构造函数
  constructor(values) {
    Object.assign(this, values);
  }
  
  // 保存记录
  save() {
    const modelName = this.constructor.modelName;
    return this.id ? 
      this.constructor.update(this.dataValues, { where: { id: this.id } }) : 
      this.constructor.create(this.dataValues);
  }
  
  // 类方法：初始化模型
  static init(attributes, options) {
    this.modelName = options.modelName || this.name;
    this.attributes = attributes;
    this.db = db;
    
    // 添加数据库操作方法
    this.findAll = (options) => db.findAll(this.modelName);
    this.findByPk = (id) => db.findByPk(this.modelName, id);
    this.findOne = (options) => db.findOne(this.modelName, options.where || {});
    this.create = (data) => db.create(this.modelName, data);
    this.update = (data, options) => db.update(this.modelName, data, options.where || {});
    this.destroy = (options) => db.destroy(this.modelName, options.where || {});
    
    return this;
  }
  
  // 静态属性：模型名称
  static _modelName;
  
  // 类方法：获取模型名称
  static get modelName() {
    return this._modelName || this.name;
  }
  
  // 类方法：设置模型名称
  static set modelName(value) {
    this._modelName = value;
  }
  
  // 关联方法模拟：belongsTo
  static belongsTo(model, options) {
    this.associations = this.associations || {};
    this.associations.belongsTo = { model, options };
    return this;
  }
  
  // 关联方法模拟：hasMany
  static hasMany(model, options) {
    this.associations = this.associations || {};
    this.associations.hasMany = { model, options };
    return this;
  }
  
  // 关联方法模拟：hasOne
  static hasOne(model, options) {
    this.associations = this.associations || {};
    this.associations.hasOne = { model, options };
    return this;
  }
  
  // 关联方法模拟：belongsToMany
  static belongsToMany(model, options) {
    this.associations = this.associations || {};
    this.associations.belongsToMany = { model, options };
    return this;
  }
  
  // 同步方法模拟：sync
  static sync(options) {
    // 在内存数据库中初始化该模型的数据
    const modelName = this.name;
    if (!db.data[modelName]) {
      db.data[modelName] = [];
      db.counters[modelName] = 1;
    }
    return Promise.resolve();
  }
  
  // 统计方法模拟：count
  static count(options) {
    const modelName = this.modelName;
    if (!db.data[modelName]) {
      db.data[modelName] = [];
      db.counters[modelName] = 1;
    }
    let count = db.data[modelName].length;
    return Promise.resolve(count);
  }
}

// 测试数据库连接（总是成功，因为是内存存储）
async function testConnection() {
  try {
    console.log('内存数据库连接成功');
    return true;
  } catch (error) {
    console.error('数据库连接警告:', error.message);
    console.log('继续启动服务器，部分功能可能受限');
    return false;
  }
}

// 创建模拟的Sequelize实例
const sequelize = {
  Model,
  DataTypes,
  
  // 添加config属性以模拟真实的Sequelize实例
  config: {
    storage: 'memory.db' // 模拟SQLite数据库文件路径
  },
  
  // 添加define方法支持
  define: (modelName, attributes, options) => {
    // 创建一个新的模型类
    class NewModel extends Model {
      static modelName = modelName;
    }
    
    // 初始化模型
    NewModel.init(attributes, { ...options, modelName });
    
    return NewModel;
  },
  
  sync: () => Promise.resolve(), // 不需要同步，因为是内存存储
  authenticate: () => Promise.resolve() // 总是认证成功
};

// 导出模拟的Sequelize对象和方法
// 注意：我们需要让模型文件能够直接导入Model和DataTypes
export { sequelize, testConnection, Model, DataTypes };
