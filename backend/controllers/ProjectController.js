import Project from '../models/Project.js';
import Group from '../models/Group.js';
import { Op } from 'sequelize';

class ProjectController {
  // 获取项目列表
  static async getProjectList(req, res) {
    try {
      const { page = 1, pageSize = 10, projectName, status } = req.query;
      
      const where = {};
      if (projectName) {
        where.projectName = { [Op.like]: `%${projectName}%` };
      }
      if (status) {
        where.status = status;
      }
      
      const offset = (page - 1) * pageSize;
      const limit = parseInt(pageSize, 10);
      
      const { count, rows } = await Project.findAndCountAll({
        where,
        offset,
        limit,
        order: [['createdAt', 'DESC']]
      });
      
      res.json({
        code: 200,
        msg: '获取成功',
        data: {
          list: rows,
          total: count,
          page: parseInt(page, 10),
          pageSize: limit
        }
      });
    } catch (error) {
      console.error('获取项目列表失败:', error);
      res.status(500).json({
        code: 500,
        msg: '获取失败',
        error: error.message
      });
    }
  }

  // 获取项目详情
  static async getProjectDetail(req, res) {
    try {
      const { id } = req.params;
      const project = await Project.findByPk(id, {
        include: [{ model: Group, as: 'group' }]
      });
      
      if (!project) {
        return res.status(404).json({
          code: 404,
          msg: '项目不存在'
        });
      }
      
      res.json({
        code: 200,
        msg: '获取成功',
        data: project
      });
    } catch (error) {
      console.error('获取项目详情失败:', error);
      res.status(500).json({
        code: 500,
        msg: '获取失败',
        error: error.message
      });
    }
  }

  // 创建项目
  static async createProject(req, res) {
    try {
      const { projectName, description, startDate, endDate, status } = req.body;
      
      // 验证项目名称是否已存在
      const existingProject = await Project.findOne({ where: { projectName } });
      if (existingProject) {
        return res.status(400).json({
          code: 400,
          msg: '项目名称已存在'
        });
      }
      
      const project = await Project.create({
        projectName,
        description,
        startDate,
        endDate,
        status: status || 'active',
        createdBy: req.user?.username || 'system'
      });
      
      res.json({
        code: 200,
        msg: '创建成功',
        data: project
      });
    } catch (error) {
      console.error('创建项目失败:', error);
      res.status(500).json({
        code: 500,
        msg: '创建失败',
        error: error.message
      });
    }
  }

  // 更新项目
  static async updateProject(req, res) {
    try {
      const { id } = req.params;
      const { projectName, description, startDate, endDate, status } = req.body;
      
      const project = await Project.findByPk(id);
      if (!project) {
        return res.status(404).json({
          code: 404,
          msg: '项目不存在'
        });
      }
      
      // 检查项目名称是否与其他项目冲突
      if (projectName && projectName !== project.projectName) {
        const existingProject = await Project.findOne({
          where: { projectName, id: { [Op.ne]: id } }
        });
        if (existingProject) {
          return res.status(400).json({
            code: 400,
            msg: '项目名称已存在'
          });
        }
      }
      
      await project.update({
        projectName,
        description,
        startDate,
        endDate,
        status
      });
      
      res.json({
        code: 200,
        msg: '更新成功',
        data: project
      });
    } catch (error) {
      console.error('更新项目失败:', error);
      res.status(500).json({
        code: 500,
        msg: '更新失败',
        error: error.message
      });
    }
  }

  // 删除项目
  static async deleteProject(req, res) {
    try {
      const { id } = req.params;
      
      const project = await Project.findByPk(id);
      if (!project) {
        return res.status(404).json({
          code: 404,
          msg: '项目不存在'
        });
      }
      
      await project.destroy();
      
      res.json({
        code: 200,
        msg: '删除成功'
      });
    } catch (error) {
      console.error('删除项目失败:', error);
      res.status(500).json({
        code: 500,
        msg: '删除失败',
        error: error.message
      });
    }
  }

  // 更新项目状态
  static async updateProjectStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      const project = await Project.findByPk(id);
      if (!project) {
        return res.status(404).json({
          code: 404,
          msg: '项目不存在'
        });
      }
      
      await project.update({ status });
      
      res.json({
        code: 200,
        msg: '状态更新成功',
        data: project
      });
    } catch (error) {
      console.error('更新项目状态失败:', error);
      res.status(500).json({
        code: 500,
        msg: '状态更新失败',
        error: error.message
      });
    }
  }
}

export default ProjectController;