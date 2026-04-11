// 测试sqlite3模块是否能正常工作
import sqlite3 from 'sqlite3';
const sqlite3Verbose = sqlite3.verbose();

// 创建一个内存数据库
const db = new sqlite3Verbose.Database(':memory:', (err) => {
  if (err) {
    console.error('无法连接到数据库:', err.message);
  } else {
    console.log('成功连接到内存数据库');
  }
});

// 创建一个表
db.run('CREATE TABLE test (id INT, name TEXT)', (err) => {
  if (err) {
    console.error('无法创建表:', err.message);
  } else {
    console.log('成功创建表');
  }
});

// 插入一条数据
db.run('INSERT INTO test VALUES (1, "测试")', (err) => {
  if (err) {
    console.error('无法插入数据:', err.message);
  } else {
    console.log('成功插入数据');
  }
});

// 查询数据
db.all('SELECT * FROM test', (err, rows) => {
  if (err) {
    console.error('无法查询数据:', err.message);
  } else {
    console.log('查询结果:', rows);
  }
});

// 关闭数据库连接
db.close((err) => {
  if (err) {
    console.error('无法关闭数据库连接:', err.message);
  } else {
    console.log('成功关闭数据库连接');
  }
});
