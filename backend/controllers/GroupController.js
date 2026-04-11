// 引入集团模型
import Group from '../models/Group.js';
import Project from '../models/Project.js';
import { Op } from 'sequelize';

class GroupController {
  // 获取集团列表
  static async getGroupList(req, res) {
    try {
      const { page = 1, pageSize = 10, groupName, leader } = req.query;
      
      const where = {};
      if (groupName) {
        where.groupName = { [Op.like]: `%${groupName}%` };
      }
      if (leader) {
        where.leader = { [Op.like]: `%${leader}%` };
      }
      
      const offset = (page - 1) * pageSize;
      const limit = parseInt(pageSize, 10);
      
      const groups = await Group.findAndCountAll({
        where,
        offset,
        limit,
        order: [['createdAt', 'DESC']]
      });
      
      // 获取每个集团的项目数量
      const groupList = groups.rows.map(async (group) => {
        const projectCount = await Project.count({ where: { groupId: group.id } });
        return {
          ...group.toJSON(),
          projectCount
        };
      });
      
      const list = await Promise.all(groupList);
      
      res.json({
        code: 200,
        msg: '获取成功',
        data: {
          list,
          total: groups.count,
          page: parseInt(page, 10),
          pageSize: limit
        }
      });
    } catch (error) {
      console.error('获取集团列表失败:', error);
      res.status(500).json({
        code: 500,
        msg: '获取失败',
        error: error.message
      });
    }
  }

  // 获取集团详情
  static async getGroupDetail(req, res) {
    try {
      const { id } = req.params;
      const group = await Group.findByPk(id);
      
      if (!group) {
        return res.status(404).json({
          code: 404,
          msg: '集团不存在'
        });
      }
      
      // 获取集团的项目数量
      const projectCount = await Project.count({ where: { groupId: id } });
      
      res.json({
        code: 200,
        msg: '获取成功',
        data: {
          ...group.toJSON(),
          projectCount
        }
      });
    } catch (error) {
      console.error('获取集团详情失败:', error);
      res.status(500).json({
        code: 500,
        msg: '获取失败',
        error: error.message
      });
    }
  }

  // 创建集团
  static async createGroup(req, res) {
    try {
      const { groupName, description, leader, contactPhone, contactEmail } = req.body;
      
      // 验证集团名称是否已存在
      const existingGroup = await Group.findOne({ where: { groupName } });
      if (existingGroup) {
        return res.status(400).json({
          code: 400,
          msg: '集团名称已存在'
        });
      }
      
      const group = await Group.create({
        groupName,
        description,
        leader,
        contactPhone,
        contactEmail
      });
      
      res.json({
        code: 200,
        msg: '创建成功',
        data: group
      });
    } catch (error) {
      console.error('创建集团失败:', error);
      res.status(500).json({
        code: 500,
        msg: '创建失败',
        error: error.message
      });
    }
  }

  // 更新集团
  static async updateGroup(req, res) {
    try {
      const { id } = req.params;
      const { groupName, description, leader, contactPhone, contactEmail } = req.body;
      
      const group = await Group.findByPk(id);
      if (!group) {
        return res.status(404).json({
          code: 404,
          msg: '集团不存在'
        });
      }
      
      // 检查集团名称是否与其他集团冲突
      if (groupName && groupName !== group.groupName) {
        const existingGroup = await Group.findOne({
          where: { groupName, id: { [Op.ne]: id } }
        });
        if (existingGroup) {
          return res.status(400).json({
            code: 400,
            msg: '集团名称已存在'
          });
        }
      }
      
      await group.update({
        groupName,
        description,
        leader,
        contactPhone,
        contactEmail
      });
      
      res.json({
        code: 200,
        msg: '更新成功',
        data: group
      });
    } catch (error) {
      console.error('更新集团失败:', error);
      res.status(500).json({
        code: 500,
        msg: '更新失败',
        error: error.message
      });
    }
  }

  // 删除集团
  static async deleteGroup(req, res) {
    try {
      const { id } = req.params;
      
      const group = await Group.findByPk(id);
      if (!group) {
        return res.status(404).json({
          code: 404,
          msg: '集团不存在'
        });
      }
      
      // 检查是否有项目关联到该集团
      const projectCount = await Project.count({ where: { groupId: id } });
      if (projectCount > 0) {
        return res.status(400).json({
          code: 400,
          msg: '该集团下还有项目，无法删除'
        });
      }
      
      await group.destroy();
      
      res.json({
        code: 200,
        msg: '删除成功'
      });
    } catch (error) {
      console.error('删除集团失败:', error);
      res.status(500).json({
        code: 500,
        msg: '删除失败',
        error: error.message
      });
    }
  }

  // 获取集团下的项目列表
  static async getGroupProjects(req, res) {
    try {
      const { id } = req.params;
      const { page = 1, pageSize = 10 } = req.query;
      
      // 检查集团是否存在
      const group = await Group.findByPk(id);
      if (!group) {
        return res.status(404).json({
          code: 404,
          msg: '集团不存在'
        });
      }
      
      const offset = (page - 1) * pageSize;
      const limit = parseInt(pageSize, 10);
      
      const projects = await Project.findAndCountAll({
        where: { groupId: id },
        offset,
        limit,
        order: [['createdAt', 'DESC']]
      });
      
      res.json({
        code: 200,
        msg: '获取成功',
        data: {
          list: projects.rows,
          total: projects.count,
          page: parseInt(page, 10),
          pageSize: limit
        }
      });
    } catch (error) {
      console.error('获取集团项目列表失败:', error);
      res.status(500).json({
        code: 500,
        msg: '获取失败',
        error: error.message
      });
    }
  }

  // 分配项目到集团
  static async assignProjectToGroup(req, res) {
    try {
      const { id } = req.params;
      const { projectId } = req.body;
      
      // 检查集团是否存在
      const group = await Group.findByPk(id);
      if (!group) {
        return res.status(404).json({
          code: 404,
          msg: '集团不存在'
        });
      }
      
      // 检查项目是否存在
      const project = await Project.findByPk(projectId);
      if (!project) {
        return res.status(404).json({
          code: 404,
          msg: '项目不存在'
        });
      }
      
      // 分配项目到集团
      await project.update({ groupId: id });
      
      res.json({
        code: 200,
        msg: '分配成功',
        data: project
      });
    } catch (error) {
      console.error('分配项目失败:', error);
      res.status(500).json({
        code: 500,
        msg: '分配失败',
        error: error.message
      });
    }
  }

  // 从集团移除项目
  static async removeProjectFromGroup(req, res) {
    try {
      const { id, projectId } = req.params;
      
      // 检查集团是否存在
      const group = await Group.findByPk(id);
      if (!group) {
        return res.status(404).json({
          code: 404,
          msg: '集团不存在'
        });
      }
      
      // 检查项目是否存在且属于该集团
      const project = await Project.findOne({ where: { id: projectId, groupId: id } });
      if (!project) {
        return res.status(404).json({
          code: 404,
          msg: '项目不存在或不属于该集团'
        });
      }
      
      // 移除项目的集团关联
      await project.update({ groupId: null });
      
      res.json({
        code: 200,
        msg: '移除成功',
        data: project
      });
    } catch (error) {
      console.error('移除项目失败:', error);
      res.status(500).json({
        code: 500,
        msg: '移除失败',
        error: error.message
      });
    }
  }
}

export default GroupController;