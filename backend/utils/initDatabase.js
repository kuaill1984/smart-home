import { sequelize } from '../config/database.js';
import User from '../models/User.js';
import Room from '../models/Room.js';
import Log from '../models/Log.js';
import Group from '../models/Group.js';
import Project from '../models/Project.js';
import Role from '../models/Role.js';
import { hashPassword } from './auth.js';

async function initDatabase() {
  try {
    console.log('开始初始化数据库...');
    
    // 按正确顺序创建表（先创建被依赖表，再创建依赖表）
    // 角色表不再强制重建，保持原有数据
    // 移除每个sync的logging参数，使用全局配置，减少日志输出
    await Role.sync(); // 仅在表不存在时创建
    await User.sync();
    await Group.sync(); // 先创建集团表
    await Project.sync(); // 再创建项目表
    await Room.sync();
    await Log.sync(); // 对日志表也使用相同策略
    console.log('数据库表创建成功');
    
    // 获取现有用户数量
    const userCount = await User.count();
    
    console.log('开始同步前端用户数据...');
    
    // 前端模拟数据中的用户列表
    const frontendUsers = [
      // 用户列表中的用户
      { 
        username: 'admin', 
        password: 'admin123', 
        nickname: '张三', 
        email: 'admin@example.com', 
        roles: 'R_SUPER',
        avatar: 'https://picsum.photos/id/1/200/200',
        gender: '男',
        phone: '13800138001'
      },
      { 
        username: 'manager', 
        password: '123456', 
        nickname: '李四', 
        email: 'manager@example.com', 
        roles: 'R_ADMIN',
        avatar: 'https://picsum.photos/id/2/200/200',
        gender: '男',
        phone: '13800138002'
      },
      { 
        username: 'receptionist', 
        password: '123456', 
        nickname: '王五', 
        email: 'receptionist@example.com', 
        roles: 'R_RECEPTION',
        avatar: 'https://picsum.photos/id/3/200/200',
        gender: '女',
        phone: '13800138003'
      },
      // 登录验证中额外支持的用户
      { 
        username: 'Super', 
        password: '123456', 
        nickname: '赵六', 
        email: 'super@example.com', 
        roles: 'R_SUPER',
        avatar: 'https://picsum.photos/id/4/200/200',
        gender: '男',
        phone: '13800138004'
      },
      { 
        username: 'Admin', 
        password: '123456', 
        nickname: '钱七', 
        email: 'admin2@example.com', 
        roles: 'R_ADMIN',
        avatar: 'https://picsum.photos/id/5/200/200',
        gender: '男',
        phone: '13800138005'
      },
      { 
        username: 'User', 
        password: '123456', 
        nickname: '孙八', 
        email: 'user@example.com', 
        roles: 'R_ADMIN',
        avatar: 'https://picsum.photos/id/6/200/200',
        gender: '女',
        phone: '13800138006'
      }
    ];
    
    // 确保关键用户（如admin）始终存在，其他用户只在不存在时创建
    for (const userData of frontendUsers) {
      // 检查用户是否已存在
      const existingUser = await User.findOne({
        where: { username: userData.username }
      });
      
      if (existingUser) {
          // 更新用户信息，包括nickname、roles、gender和phone
          const updateData = {};
          if (userData.username === 'admin' && existingUser.roles !== 'R_SUPER') {
            updateData.roles = 'R_SUPER';
          }
          if (existingUser.nickname !== userData.nickname) {
            updateData.nickname = userData.nickname;
          }
          if (!existingUser.gender || existingUser.gender === '未知') {
            updateData.gender = userData.gender || '未知';
          }
          if (!existingUser.phone) {
            updateData.phone = userData.phone;
          }
          
          if (Object.keys(updateData).length > 0) {
            await existingUser.update(updateData);
            console.log(`用户 ${userData.username} 已更新:`, updateData);
          } else {
            console.log(`用户 ${userData.username} 信息无需更新，跳过`);
          }
      } else {
        // 创建新用户
        await User.create({
          username: userData.username,
          password: hashPassword(userData.password),
          nickname: userData.nickname,
          email: userData.email,
          roles: userData.roles,
          avatar: userData.avatar,
          gender: userData.gender || '未知',
          phone: userData.phone
        });
        console.log(`用户 ${userData.username} 创建成功`);
      }
    }
    
    console.log('前端用户数据同步完成');
    
    // 初始化房间数据
    console.log('开始初始化房间数据...');
    
    // 检查是否已有房间数据
    const existingRoomCount = await Room.count();
    
    // 如果没有房间数据，才插入默认数据
    if (existingRoomCount === 0) {
      // 初始房间数据
      const initialRooms = [
        { roomNumber: '101', roomType: '单人间', price: 298.00, floor: 1, capacity: 1, area: 25, status: '空闲', description: '舒适单人间', amenities: '空调,电视,独立卫浴' },
        { roomNumber: '102', roomType: '单人间', price: 298.00, floor: 1, capacity: 1, area: 25, status: '空闲', description: '舒适单人间', amenities: '空调,电视,独立卫浴' },
        { roomNumber: '103', roomType: '双人间', price: 398.00, floor: 1, capacity: 2, area: 35, status: '空闲', description: '豪华双人间', amenities: '空调,电视,独立卫浴,免费WiFi' },
        { roomNumber: '104', roomType: '双人间', price: 398.00, floor: 1, capacity: 2, area: 35, status: '维修中', description: '豪华双人间', amenities: '空调,电视,独立卫浴,免费WiFi' },
        { roomNumber: '201', roomType: '双人间', price: 428.00, floor: 2, capacity: 2, area: 40, status: '已入住', description: '行政双人间', amenities: '空调,电视,独立卫浴,迷你吧,免费WiFi' },
        { roomNumber: '202', roomType: '双人间', price: 428.00, floor: 2, capacity: 2, area: 40, status: '空闲', description: '行政双人间', amenities: '空调,电视,独立卫浴,迷你吧,免费WiFi' },
        { roomNumber: '203', roomType: '套房', price: 698.00, floor: 2, capacity: 3, area: 60, status: '空闲', description: '豪华套房', amenities: '空调,电视,独立卫浴,客厅,迷你吧,免费WiFi' },
        { roomNumber: '301', roomType: '套房', price: 798.00, floor: 3, capacity: 3, area: 65, status: '空闲', description: '总统套房', amenities: '空调,电视,独立卫浴,客厅,餐厅,迷你吧,免费WiFi' },
        { roomNumber: '302', roomType: '单人间', price: 328.00, floor: 3, capacity: 1, area: 30, status: '空闲', description: '商务单人间', amenities: '空调,电视,独立卫浴,办公桌,免费WiFi' },
        { roomNumber: '303', roomType: '双人间', price: 458.00, floor: 3, capacity: 2, area: 45, status: '已预订', description: '商务双人间', amenities: '空调,电视,独立卫浴,办公桌,免费WiFi' }
      ];
      
      // 逐个处理房间数据
      for (const roomData of initialRooms) {
        // 创建新房间
        await Room.create(roomData);
        console.log(`默认房间 ${roomData.roomNumber} 创建成功`);
      }
      console.log('默认房间数据初始化完成');
    } else {
      console.log(`数据库中已有 ${existingRoomCount} 个房间数据，跳过默认数据初始化`);
    }
    
    console.log('房间数据初始化完成');
    
    // 初始化集团数据
    await initGroupData();
    
    // 初始化角色数据
    await initRoleData();
    
    // 初始化项目数据
    await initProjectData();
    
    console.log('数据库初始化完成');
  } catch (error) {
    console.error('数据库初始化失败:', error);
    process.exit(1);
  }
}

// 初始化集团数据
async function initGroupData() {
  try {
    console.log('开始初始化集团数据...');
    
    // 检查是否已有集团数据
    const existingGroupCount = await Group.count();
    
    // 如果没有集团数据，才插入默认数据
    if (existingGroupCount === 0) {
      const defaultGroups = [
        {
          groupName: '环球酒店集团',
          description: '国际连锁酒店集团，拥有多家五星级酒店',
          leader: '张三',
          contactPhone: '13800138000',
          contactEmail: 'zhangsan@globalhotel.com'
        },
        {
          groupName: '万豪酒店集团',
          description: '知名豪华酒店品牌，提供高端住宿体验',
          leader: '李四',
          contactPhone: '13900139000',
          contactEmail: 'lisi@marriott.com'
        },
        {
          groupName: '如家酒店集团',
          description: '经济型连锁酒店，提供舒适便捷的住宿服务',
          leader: '王五',
          contactPhone: '13700137000',
          contactEmail: 'wangwu@homeinn.com'
        }
      ];
      
      for (const groupData of defaultGroups) {
        await Group.create(groupData);
        console.log(`默认集团 ${groupData.groupName} 创建成功`);
      }
      console.log('默认集团数据初始化完成');
    } else {
      console.log(`数据库中已有 ${existingGroupCount} 个集团数据，跳过默认数据初始化`);
    }
    
    console.log('集团数据初始化完成');
  } catch (error) {
    console.error('初始化集团数据失败:', error);
    throw error;
  }
}

// 初始化项目数据
async function initProjectData() {
  try {
    console.log('开始初始化项目数据...');
    
    // 获取所有集团
    const groups = await Group.findAll();
    if (groups.length === 0) {
      console.log('没有找到集团数据，跳过项目初始化');
      return;
    }
    
    // 检查是否已有项目数据
    const existingProjectCount = await Project.count();
    
    // 如果没有项目数据，才插入默认数据
    if (existingProjectCount === 0) {
      const defaultProjects = [
        {
          projectName: 'PWS管理系统',
          description: '智能酒店管理系统，提供客房管理、预订、账单等功能',
          startDate: '2024-01-01',
          endDate: '2024-12-31',
          status: 'active',
          groupId: groups[0].id,
          createdBy: 'admin'
        },
        {
          projectName: '会员管理系统',
          description: '酒店会员积分和等级管理系统',
          startDate: '2024-02-01',
          endDate: '2024-08-31',
          status: 'active',
          groupId: groups[0].id,
          createdBy: 'admin'
        },
        {
          projectName: '在线预订平台',
          description: '酒店房间在线预订和支付平台',
          startDate: '2023-11-01',
          endDate: '2024-05-31',
          status: 'completed',
          groupId: groups.length > 1 ? groups[1].id : groups[0].id,
          createdBy: 'manager'
        },
        {
          projectName: '酒店餐饮管理系统',
          description: '管理酒店餐厅点餐和结算的系统',
          startDate: '2024-03-15',
          endDate: '2024-09-15',
          status: 'paused',
          groupId: groups.length > 2 ? groups[2].id : groups[0].id,
          createdBy: 'admin'
        }
      ];
      
      for (const projectData of defaultProjects) {
        await Project.create(projectData);
        console.log(`默认项目 ${projectData.projectName} 创建成功`);
      }
      console.log('默认项目数据初始化完成');
    } else {
      console.log(`数据库中已有 ${existingProjectCount} 个项目数据，跳过默认数据初始化`);
    }
    
    console.log('项目数据初始化完成');
  } catch (error) {
    console.error('初始化项目数据失败:', error);
    throw error;
  }
}

// 初始化角色数据
async function initRoleData() {
  try {
    console.log('开始初始化角色数据...');
    
    // 检查是否已有角色数据
    const existingRoleCount = await Role.count();
    
    // 如果没有角色数据，才插入默认数据
    if (existingRoleCount === 0) {
      // 定义系统角色数据，为各角色分配更全面的权限
      const roles = [
        {
          roleCode: 'R_SUPER',
          roleName: '超级管理员',
          description: '系统最高权限角色',
          permissions: 'dashboard,finance,inventory,production,sales,system,user,role,menu,analytics,support,group,project,room,log,reception',
          status: 1
        },
        {
          roleCode: 'R_ADMIN',
          roleName: '管理员',
          description: '系统管理角色',
          permissions: 'dashboard,system,user,role,menu,finance,inventory,production,sales,analytics,group,project,room,log',
          status: 1
        },
        {
          roleCode: 'R_PROJ_ADMIN',
          roleName: '项目管理员',
          description: '项目管理角色',
          permissions: 'dashboard,project,analytics',
          status: 1
        },
        {
          roleCode: 'R_SALES_ADMIN',
          roleName: '销售管理员',
          description: '销售管理角色',
          permissions: 'dashboard,sales,analytics',
          status: 1
        },
        {
          roleCode: 'R_PURCH_ADMIN',
          roleName: '采购管理员',
          description: '采购管理角色',
          permissions: 'dashboard,inventory,purchase,analytics',
          status: 1
        },
        {
          roleCode: 'R_WAREHOUSE_ADMIN',
          roleName: '仓库管理员',
          description: '仓库管理角色',
          permissions: 'dashboard,inventory,warehouse,analytics',
          status: 1
        },
        {
          roleCode: 'R_GROUP_ADMIN',
          roleName: '集团管理员',
          description: '集团管理角色',
          permissions: 'dashboard,group,project,analytics',
          status: 1
        },
        {
          roleCode: 'R_PROD_ADMIN',
          roleName: '生产管理员',
          description: '生产管理角色',
          permissions: 'dashboard,production,inventory,analytics',
          status: 1
        },
        {
          roleCode: 'R_HR_ADMIN',
          roleName: '人事管理员',
          description: '人事管理角色',
          permissions: 'dashboard,hr,user,analytics',
          status: 1
        },
        {
          roleCode: 'R_ADMIN_ADMIN',
          roleName: '行政管理员',
          description: '行政管理角色',
          permissions: 'dashboard,admin,analytics',
          status: 1
        },
        {
          roleCode: 'R_MAINT_ADMIN',
          roleName: '机电管理员',
          description: '机电管理角色',
          permissions: 'dashboard,maintenance,room,analytics',
          status: 1
        },
        {
          roleCode: 'R_RECEPTION',
          roleName: '前台接待',
          description: '前台接待角色',
          permissions: 'dashboard,reception,room,log',
          status: 1
        },
        {
          roleCode: 'R_USER',
          roleName: '普通用户',
          description: '普通用户角色',
          permissions: 'dashboard,analytics',
          status: 1
        },
        {
          roleCode: 'R_FINANCE',
          roleName: '财务管理员',
          description: '财务管理人员角色',
          permissions: 'dashboard,finance,analytics',
          status: 1
        },
        {
          roleCode: 'R_ANALYST',
          roleName: '数据分析师',
          description: '数据分析人员角色',
          permissions: 'dashboard,analytics,finance,inventory,production,sales',
          status: 1
        },
        {
          roleCode: 'R_SUPPORT',
          roleName: '客服专员',
          description: '客户服务人员角色',
          permissions: 'dashboard,support,room,log',
          status: 1
        }
      ];
      
      // 逐个创建角色
      for (const role of roles) {
        await Role.create(role);
        console.log(`角色 ${role.roleName} (${role.roleCode}) 创建成功`);
      }
      console.log('默认角色数据初始化完成');
    } else {
      console.log(`数据库中已有 ${existingRoleCount} 个角色数据，跳过默认数据初始化`);
    }
    
    console.log('角色数据初始化完成');
  } catch (error) {
    console.error('初始化角色数据失败:', error);
    throw error;
  }
}

export default initDatabase;