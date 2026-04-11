<!-- 官方文档 -->
<template>
  <div class="art-design-doc">
    <div class="doc-header">
      <h1>PWS Management System 文档中心</h1>
      <p>一款专注于用户体验和快速开发的开源后台管理解决方案</p>
    </div>
    
    <div class="doc-content">
      <div class="doc-sidebar">
        <el-menu :default-active="activeSection" class="sidebar-menu">
          <el-menu-item index="intro" @click="activeSection = 'intro'">项目介绍</el-menu-item>
          <el-menu-item index="features" @click="activeSection = 'features'">核心特性</el-menu-item>
          <el-menu-item index="guide" @click="activeSection = 'guide'">快速开始</el-menu-item>
          <el-menu-item index="components" @click="activeSection = 'components'">组件库</el-menu-item>
          <el-menu-item index="api" @click="activeSection = 'api'">API 文档</el-menu-item>
        </el-menu>
      </div>
      
      <div class="doc-main">
        <div v-show="activeSection === 'intro'" class="doc-section">
          <h2>项目介绍</h2>
          <p>PWS Management System 是一款基于 ElementPlus 设计规范的开源后台管理解决方案，致力于提供更美观、更实用的前端界面，帮助开发者轻松构建高质量的后台系统。</p>
          <p>本系统具有优雅的界面设计、完整的功能模块、灵活的配置选项以及优秀的开发体验，适用于各种中大型企业级应用开发。</p>
        </div>
        
        <div v-show="activeSection === 'features'" class="doc-section">
          <h2>核心特性</h2>
          <ul class="feature-list">
            <li>🎨 <strong>精心设计的界面</strong> - 基于 ElementPlus 进行了视觉上的精心优化</li>
            <li>🚀 <strong>快速开发</strong> - 提供完整的基础架构和组件库，加速开发进程</li>
            <li>🔧 <strong>灵活配置</strong> - 支持多种配置选项，满足不同项目需求</li>
            <li>📱 <strong>响应式设计</strong> - 适配各种屏幕尺寸，提供良好的移动端体验</li>
            <li>🔒 <strong>完善的权限管理</strong> - 细粒度的权限控制，确保系统安全</li>
            <li>📊 <strong>数据可视化</strong> - 集成丰富的图表组件，直观展示数据</li>
            <li>🌐 <strong>国际化支持</strong> - 内置多语言切换功能，支持全球化部署</li>
          </ul>
        </div>
        
        <div v-show="activeSection === 'guide'" class="doc-section">
          <h2>快速开始</h2>
          <div class="guide-step">
            <h3>1. 环境准备</h3>
            <p>确保您的环境中安装了 Node.js (v16+) 和 npm/yarn/pnpm。</p>
          </div>
          
          <div class="guide-step">
            <h3>2. 安装依赖</h3>
            <pre><code>cd management-system
npm install
# 或
pnpm install</code></pre>
          </div>
          
          <div class="guide-step">
            <h3>3. 开发模式</h3>
            <pre><code>npm run dev
# 或
pnpm dev</code></pre>
            <p>启动后可访问 http://localhost:3007 查看效果。</p>
          </div>
          
          <div class="guide-step">
            <h3>4. 构建生产版本</h3>
            <pre><code>npm run build
# 或
pnpm build</code></pre>
          </div>
        </div>
        
        <div v-show="activeSection === 'components'" class="doc-section">
          <h2>组件库</h2>
          <p>PWS Management System 基于 ElementPlus 组件库进行了扩展和优化，提供了丰富的组件供开发者使用：</p>
          
          <div class="component-grid">
            <div class="component-item">
              <h3>基础组件</h3>
              <p>按钮、输入框、选择器、开关等常用表单组件</p>
            </div>
            <div class="component-item">
              <h3>布局组件</h3>
              <p>容器、网格、布局等页面结构组件</p>
            </div>
            <div class="component-item">
              <h3>表格组件</h3>
              <p>数据表格、树形表格、可编辑表格等</p>
            </div>
            <div class="component-item">
              <h3>弹窗组件</h3>
              <p>对话框、抽屉、消息提示等交互组件</p>
            </div>
            <div class="component-item">
              <h3>图表组件</h3>
              <p>折线图、柱状图、饼图等数据可视化组件</p>
            </div>
            <div class="component-item">
              <h3>导航组件</h3>
              <p>菜单、标签页、面包屑等页面导航组件</p>
            </div>
          </div>
        </div>
        
        <div v-show="activeSection === 'api'" class="doc-section">
          <h2>API 文档</h2>
          <p>系统提供了完整的 API 接口，方便与后端服务进行交互。以下是主要的 API 模块：</p>
          
          <div class="api-category">
            <h3>用户管理</h3>
            <p>提供用户的登录、注册、信息修改等功能的 API 接口</p>
          </div>
          
          <div class="api-category">
            <h3>菜单管理</h3>
            <p>管理系统菜单、权限分配等功能的 API 接口</p>
          </div>
          
          <div class="api-category">
            <h3>项目管理</h3>
            <p>管理系统中的项目信息、状态等功能的 API 接口</p>
          </div>
          
          <div class="api-category">
            <h3>数据统计</h3>
            <p>提供系统运行数据统计、报表生成等功能的 API 接口</p>
          </div>
        </div>
      </div>
    </div>
    
    <div class="doc-footer">
      <p>© 2024 PWS Management System. 开源项目，欢迎贡献代码。</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMenu, ElMenuItem } from 'element-plus'

// 当前激活的文档章节
const activeSection = ref('intro')
</script>

<style lang="scss" scoped>
.art-design-doc {
  min-height: 100vh;
  background-color: #f5f7fa;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  
  .doc-header {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    padding: 60px 20px;
    text-align: center;
    
    h1 {
      font-size: 36px;
      margin: 0 0 16px 0;
      font-weight: 600;
    }
    
    p {
      font-size: 18px;
      opacity: 0.9;
      margin: 0;
    }
  }
  
  .doc-content {
    display: flex;
    max-width: 1200px;
    margin: 0 auto;
    padding: 40px 20px;
    gap: 30px;
    
    .doc-sidebar {
      width: 200px;
      flex-shrink: 0;
      
      .sidebar-menu {
        background: white;
        border-radius: 8px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        
        .el-menu-item {
          height: 50px;
          line-height: 50px;
          font-size: 15px;
          transition: all 0.3s ease;
          
          &:hover {
            background-color: #f0f2f5;
          }
          
          &.is-active {
            color: #667eea;
            background-color: #f0f2f5;
          }
        }
      }
    }
    
    .doc-main {
      flex: 1;
      background: white;
      border-radius: 8px;
      padding: 30px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      
      .doc-section {
        
        h2 {
          font-size: 28px;
          margin: 0 0 24px 0;
          color: #1f2937;
          font-weight: 600;
          border-bottom: 2px solid #667eea;
          padding-bottom: 12px;
        }
        
        h3 {
          font-size: 20px;
          margin: 24px 0 16px 0;
          color: #374151;
          font-weight: 500;
        }
        
        p {
          font-size: 16px;
          line-height: 1.8;
          color: #4b5563;
          margin: 0 0 16px 0;
        }
        
        pre {
          background-color: #f3f4f6;
          border-radius: 6px;
          padding: 16px;
          overflow-x: auto;
          margin: 16px 0;
          
          code {
            font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
            font-size: 14px;
            color: #1f2937;
          }
        }
        
        .feature-list {
          list-style: none;
          padding: 0;
          margin: 16px 0;
          
          li {
            font-size: 16px;
            line-height: 1.8;
            color: #4b5563;
            margin-bottom: 12px;
            padding-left: 28px;
            position: relative;
            
            strong {
              color: #1f2937;
            }
            
            &::before {
              content: '';
              position: absolute;
              left: 0;
              top: 6px;
              font-size: 18px;
            }
          }
        }
        
        .guide-step {
          margin-bottom: 32px;
        }
        
        .component-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 20px;
          margin: 20px 0;
          
          .component-item {
            background-color: #f9fafb;
            border-radius: 8px;
            padding: 20px;
            transition: all 0.3s ease;
            
            &:hover {
              transform: translateY(-2px);
              box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
            }
            
            h3 {
              font-size: 18px;
              margin: 0 0 8px 0;
              color: #374151;
            }
            
            p {
              font-size: 14px;
              color: #6b7280;
              margin: 0;
            }
          }
        }
        
        .api-category {
          margin-bottom: 24px;
          padding: 16px;
          background-color: #f9fafb;
          border-radius: 8px;
          
          h3 {
            font-size: 18px;
            margin: 0 0 8px 0;
            color: #374151;
          }
          
          p {
            font-size: 14px;
            color: #6b7280;
            margin: 0;
          }
        }
      }
    }
  }
  
  .doc-footer {
    background-color: #1f2937;
    color: #9ca3af;
    padding: 24px 20px;
    text-align: center;
    font-size: 14px;
    
    p {
      margin: 0;
    }
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .art-design-doc {
    .doc-content {
      flex-direction: column;
      
      .doc-sidebar {
        width: 100%;
        
        .sidebar-menu {
          display: flex;
          overflow-x: auto;
          border-radius: 8px;
          
          .el-menu-item {
            white-space: nowrap;
            flex-shrink: 0;
          }
        }
      }
      
      .doc-main {
        padding: 20px;
      }
    }
  }
}
</style>