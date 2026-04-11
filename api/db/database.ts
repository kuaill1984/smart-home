import { Storage } from './storage.js';

/**
 * 数据库类，提供基本的CRUD操作
 */
export class Database {
  private collections: Map<string, any[]>;

  constructor() {
    this.collections = new Map();
    // 初始化所有集合
    this.loadCollections();
  }

  /**
   * 加载所有集合数据
   */
  private loadCollections(): void {
    // 这里可以添加需要的集合
    const collections = ['users', 'groups', 'projects', 'rooms', 'devices', 'user_roles'];
    collections.forEach(collection => {
      let data = Storage.load(collection);
      
      // 在Vercel环境中，如果用户数据为空，预加载测试数据
      if (collection === 'users' && data.length === 0 && process.env.VERCEL === '1') {
        data = [
          {
            id: 'A000001',
            username: 'kuaill',
            email: 'kuaill@example.com',
            passwordHash: 'abc123', // 临时使用明文密码，在Vercel环境中会特殊处理
            role: 'super_admin',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          }
        ];
        Storage.save(collection, data);
      }
      
      // 在Vercel环境中，如果用户角色数据为空，预加载测试数据
      if (collection === 'user_roles' && data.length === 0 && process.env.VERCEL === '1') {
        data = [
          {
            id: 'A000001',
            userId: 'A000001',
            role: 'super_admin',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          }
        ];
        Storage.save(collection, data);
      }
      
      this.collections.set(collection, data);
    });
  }

  /**
   * 获取集合
   * @param collection 集合名称
   * @returns 集合数据
   */
  private getCollection(collection: string): any[] {
    if (!this.collections.has(collection)) {
      this.collections.set(collection, []);
    }
    return this.collections.get(collection)!;
  }

  /**
   * 保存集合
   * @param collection 集合名称
   */
  private saveCollection(collection: string): void {
    const data = this.getCollection(collection);
    Storage.save(collection, data);
  }

  /**
   * 创建记录
   * @param collection 集合名称
   * @param data 数据
   * @returns 创建的记录
   */
  create(collection: string, data: any): any {
    const collectionData = this.getCollection(collection);
    
    // 生成ID
    const id = this.generateId(collection);
    
    const newRecord = {
      id,
      ...data,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    collectionData.push(newRecord);
    this.saveCollection(collection);
    return newRecord;
  }

  /**
   * 查找单个记录
   * @param collection 集合名称
   * @param where 条件
   * @returns 找到的记录
   */
  findOne(collection: string, where: any): any {
    const collectionData = this.getCollection(collection);
    return collectionData.find((item: any) => {
      for (const key in where) {
        if (item[key] !== where[key]) {
          return false;
        }
      }
      return true;
    });
  }

  /**
   * 查找多个记录
   * @param collection 集合名称
   * @param where 条件
   * @returns 找到的记录数组
   */
  findMany(collection: string, where: any = {}): any[] {
    const collectionData = this.getCollection(collection);
    return collectionData.filter((item: any) => {
      for (const key in where) {
        const condition = where[key];
        // 支持 $in 操作符
        if (typeof condition === 'object' && condition.$in) {
          if (!condition.$in.includes(item[key])) {
            return false;
          }
        } else if (item[key] !== condition) {
          return false;
        }
      }
      return true;
    });
  }

  /**
   * 更新记录
   * @param collection 集合名称
   * @param where 条件
   * @param data 更新数据
   * @returns 更新后的记录
   */
  update(collection: string, where: any, data: any): any {
    const collectionData = this.getCollection(collection);
    const index = collectionData.findIndex((item: any) => {
      for (const key in where) {
        if (item[key] !== where[key]) {
          return false;
        }
      }
      return true;
    });

    if (index === -1) {
      return null;
    }

    collectionData[index] = {
      ...collectionData[index],
      ...data,
      updatedAt: new Date().toISOString()
    };

    this.saveCollection(collection);
    return collectionData[index];
  }

  /**
   * 删除记录
   * @param collection 集合名称
   * @param where 条件
   * @returns 是否删除成功
   */
  delete(collection: string, where: any): boolean {
    const collectionData = this.getCollection(collection);
    const initialLength = collectionData.length;
    
    const filteredData = collectionData.filter((item: any) => {
      for (const key in where) {
        if (item[key] !== where[key]) {
          return true;
        }
      }
      return false;
    });

    if (filteredData.length === initialLength) {
      return false;
    }

    this.collections.set(collection, filteredData);
    this.saveCollection(collection);
    return true;
  }

  /**
   * 生成ID
   * @param collection 集合名称
   * @returns 新ID
   */
  private generateId(collection: string): any {
    const collectionData = this.getCollection(collection);
    
    // 所有集合都使用字母+6位数字格式
    if (collection === 'users' || collection === 'groups' || collection === 'projects' || collection === 'user_roles') {
      return this.generateAlphanumericId(collectionData);
    }
    
    // 其他集合使用数字ID
    if (collectionData.length === 0) {
      return 1;
    }
    const maxId = Math.max(...collectionData.map((item: any) => item.id));
    return maxId + 1;
  }
  
  /**
   * 生成字母+6位数字格式的ID
   * @param collectionData 集合数据
   * @returns 新ID
   */
  private generateAlphanumericId(collectionData: any[]): string {
    if (collectionData.length === 0) {
      return 'A000001';
    }
    
    // 提取所有ID并排序
    const ids = collectionData.map(item => item.id).sort();
    const lastId = ids[ids.length - 1];
    
    // 处理现有的数字ID
    if (typeof lastId === 'number') {
      return 'A' + (lastId + 1).toString().padStart(6, '0');
    }
    
    // 提取字母部分和数字部分
    const letter = lastId.charAt(0);
    const number = parseInt(lastId.substring(1), 10);
    
    // 生成新ID
    let newLetter = letter;
    let newNumber = number + 1;
    
    // 数字超过999999时，字母进一位
    if (newNumber > 999999) {
      newLetter = String.fromCharCode(letter.charCodeAt(0) + 1);
      newNumber = 1;
    }
    
    return `${newLetter}${newNumber.toString().padStart(6, '0')}`;
  }
}

// 导出单例
export const db = new Database();
