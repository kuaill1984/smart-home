<!-- 文档中心 -->
<template>
  <div class="system-document-container">
    <div class="page-header">
      <h2>官方文档</h2>
    </div>

    <!-- 文档卡片容器 -->
    <div class="document-cards">
      <!-- 项目介绍卡片 -->
      <div class="document-card">
        <div class="card-header">
          <el-icon class="card-icon"><Document /></el-icon>
          <h3>项目介绍</h3>
        </div>
        <div class="card-content">
          <p>了解项目的基本信息、功能特点和使用场景。</p>
        </div>
        <div class="card-footer">
          <el-button type="text" @click="openDocument('introduce')">查看详情</el-button>
        </div>
      </div>

      <!-- 开发指南卡片 -->
      <div class="document-card">
        <div class="card-header">
          <el-icon class="card-icon"><Edit /></el-icon>
          <h3>开发指南</h3>
        </div>
        <div class="card-content">
          <p>学习如何快速上手开发，配置项目环境和开发流程。</p>
        </div>
        <div class="card-footer">
          <el-button type="text" @click="openDocument('guide')">查看详情</el-button>
        </div>
      </div>

      <!-- API文档卡片 -->
      <div class="document-card">
        <div class="card-header">
          <el-icon class="card-icon"><Edit /></el-icon>
          <h3>API文档</h3>
        </div>
        <div class="card-content">
          <p>查看系统提供的所有API接口定义和使用方法。</p>
        </div>
        <div class="card-footer">
          <el-button type="text" @click="openDocument('api')">查看详情</el-button>
        </div>
      </div>

      <!-- 社区支持卡片 -->
      <div class="document-card">
        <div class="card-header">
          <el-icon class="card-icon"><UserFilled /></el-icon>
          <h3>社区支持</h3>
        </div>
        <div class="card-content">
          <p>获取社区帮助，参与讨论和问题反馈。</p>
        </div>
        <div class="card-footer">
          <el-button type="text" @click="openDocument('community')">查看详情</el-button>
        </div>
      </div>

      <!-- 常见问题卡片 -->
      <div class="document-card">
        <div class="card-header">
          <el-icon class="card-icon"><HelpFilled /></el-icon>
          <h3>常见问题</h3>
        </div>
        <div class="card-content">
          <p>查看使用过程中常见问题的解答和解决方案。</p>
        </div>
        <div class="card-footer">
          <el-button type="text" @click="openDocument('faq')">查看详情</el-button>
        </div>
      </div>

      <!-- 更新日志卡片 -->
      <div class="document-card">
        <div class="card-header">
          <el-icon class="card-icon"><InfoFilled /></el-icon>
          <h3>更新日志</h3>
        </div>
        <div class="card-content">
          <p>了解系统的版本更新历史和功能变更。</p>
        </div>
        <div class="card-footer">
          <el-button type="text" @click="openDocument('changelog')">查看详情</el-button>
        </div>
      </div>
    </div>

    <!-- 文档预览区域 -->
    <div v-if="selectedDocument" class="document-preview">
      <div class="preview-header">
        <el-button type="text" @click="selectedDocument = ''">返回列表</el-button>
        <h3>{{ selectedDocument in documentTitles ? documentTitles[selectedDocument as keyof typeof documentTitles] : '文档预览' }}</h3>
      </div>
      <div class="preview-content">
        <iframe 
          :src="getDocumentUrl(selectedDocument)"
          frameborder="0"
          class="document-iframe"
          @load="handleIframeLoad"
          @error="handleIframeError"
        ></iframe>
        <div v-if="loading" class="loading-overlay">
          <el-loading :text="'加载' + (documentTitles[selectedDocument as keyof typeof documentTitles] || '') + '中...'" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { Document, Edit, UserFilled, HelpFilled, InfoFilled } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { WEB_LINKS } from '@/utils/constants'

// 选中的文档类型
const selectedDocument = ref('')
// 加载状态
const loading = ref(false)

// 文档标题映射
const documentTitles = reactive({
  introduce: '项目介绍',
  guide: '开发指南',
  api: 'API文档',
  community: '社区支持',
  faq: '常见问题',
  changelog: '更新日志'
})

// 打开文档
const openDocument = (docType: string) => {
  selectedDocument.value = docType
  loading.value = true
}

// 获取文档URL
const getDocumentUrl = (docType: string): string => {
  console.log('WEB_LINKS:', WEB_LINKS)
  console.log('Selected document type:', docType)
  
  // 根据文档类型返回对应的URL
  let url = WEB_LINKS.DOCS
  switch (docType) {
    case 'introduce':
      url = WEB_LINKS.INTRODUCE || WEB_LINKS.DOCS
      break
    case 'community':
      url = WEB_LINKS.COMMUNITY || WEB_LINKS.DOCS
      break
    default:
      url = WEB_LINKS.DOCS
  }
  
  console.log('Document URL:', url)
  return url
}

// iframe加载完成
const handleIframeLoad = () => {
  loading.value = false
  console.log('Iframe loaded successfully')
}

// iframe加载错误处理
const handleIframeError = () => {
  loading.value = false
  console.error('Failed to load document iframe')
  ElMessage.error('文档加载失败，请稍后重试')
}
</script>

<style lang="scss" scoped>
.system-document-container {
  padding: 20px;
  height: 100%;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.page-header {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.document-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
  flex: 1;
  overflow-y: auto;
}

.document-card {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  padding: 20px;
  transition: all 0.3s ease;
  cursor: pointer;

  &:hover {
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
    transform: translateY(-2px);
  }
}

.card-header {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}

.card-icon {
  font-size: 20px;
  color: #1890ff;
  margin-right: 10px;
}

.card-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 500;
}

.card-content {
  margin-bottom: 16px;
}

.card-content p {
  margin: 0;
  color: #666;
  font-size: 14px;
  line-height: 1.5;
}

.card-footer {
  display: flex;
  justify-content: flex-end;
}

.document-preview {
  flex: 1;
  display: flex;
  flex-direction: column;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  overflow: hidden;
  position: relative;
}

.preview-header {
  padding: 16px 20px;
  background: #fafafa;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  align-items: center;
  gap: 10px;
}

.preview-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 500;
}

.preview-content {
  flex: 1;
  position: relative;
  overflow: hidden;
}

.document-iframe {
  width: 100%;
  height: 100%;
  border: none;
}

.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .document-cards {
    grid-template-columns: 1fr;
  }
}
</style>