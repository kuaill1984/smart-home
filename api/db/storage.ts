import fs from 'fs';
import path from 'path';

// 检查是否在Vercel环境中
const isVercel = process.env.VERCEL === '1';

// 内存存储，用于Vercel环境
const memoryStorage: Record<string, any[]> = {};

// 数据库文件路径
const DB_DIR = path.join(process.cwd(), 'api', 'db', 'data');

// 确保数据库目录存在（仅在非Vercel环境）
if (!isVercel && !fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

/**
 * 存储类，负责数据存储操作
 */
export class Storage {
  /**
   * 保存数据
   * @param collection 集合名称
   * @param data 数据
   */
  static save<T>(collection: string, data: T[]): void {
    if (isVercel) {
      // 在Vercel环境中使用内存存储
      memoryStorage[collection] = data;
    } else {
      // 在本地环境中使用文件存储
      const filePath = path.join(DB_DIR, `${collection}.json`);
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    }
  }

  /**
   * 加载数据
   * @param collection 集合名称
   * @returns 数据数组
   */
  static load<T>(collection: string): T[] {
    if (isVercel) {
      // 在Vercel环境中从内存读取
      return memoryStorage[collection] || [];
    } else {
      // 在本地环境中从文件读取
      const filePath = path.join(DB_DIR, `${collection}.json`);
      if (!fs.existsSync(filePath)) {
        return [];
      }
      const data = fs.readFileSync(filePath, 'utf8');
      return JSON.parse(data);
    }
  }

  /**
   * 清空集合数据
   * @param collection 集合名称
   */
  static clear(collection: string): void {
    if (isVercel) {
      // 在Vercel环境中清空内存存储
      delete memoryStorage[collection];
    } else {
      // 在本地环境中删除文件
      const filePath = path.join(DB_DIR, `${collection}.json`);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
  }
}
