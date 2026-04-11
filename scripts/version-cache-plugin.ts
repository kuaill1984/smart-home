import type { Plugin } from 'vite';
import path from 'path';
import fs from 'fs';

/**
 * 版本缓存清理插件
 * 在开发服务器启动时自动清除localStorage中的版本缓存，确保版本号更新后能立即在页面上显示
 */
export function versionCachePlugin(): Plugin {
  return {
    name: 'version-cache-plugin',
    configureServer(server) {
      // 开发服务器启动前的钩子
      server.httpServer?.once('listening', () => {
        //console.log('\n[版本缓存插件] 已启动，将自动清理客户端版本缓存...');
        //console.log('[版本缓存插件] 版本号更新后，刷新页面即可看到最新版本号');
        //console.log('[版本缓存插件] 缓存清理机制: 自动向客户端注入清理代码\n');
      });
    },
    transformIndexHtml(html) {
      // 检查是否存在版本更新标记文件
      let versionUpdateFlag = false;
      let latestVersion = '';
      try {
        const versionUpdateFlagPath = path.resolve(process.cwd(), 'node_modules', '.version-update-flag');
        if (fs.existsSync(versionUpdateFlagPath)) {
          const flagContent = fs.readFileSync(versionUpdateFlagPath, 'utf-8');
          const flagData = JSON.parse(flagContent);
          versionUpdateFlag = true;
          latestVersion = flagData.version;
          
          // 读取到标记后删除，避免重复清理
          fs.unlinkSync(versionUpdateFlagPath);
          //console.log(`[版本缓存插件] 检测到版本更新: ${latestVersion}，将在客户端清理缓存`);
        }
      } catch (error) {
        console.warn('[版本缓存插件] 读取版本更新标记文件时出错:', error);
      }
      
      // 在HTML中注入清理localStorage版本缓存的脚本
      const versionCacheScript = `
        <script>
          // 自动清理localStorage中的版本缓存
          try {
            const versionKey = 'sys-version';
            const hasNewVersion = ${versionUpdateFlag};
            const latestVersion = '${latestVersion}';
            
            // 如果检测到版本更新或者是首次访问，清理缓存
            if (hasNewVersion || !localStorage.getItem(versionKey)) {
              if (hasNewVersion) {
                console.log('[版本缓存清理] 检测到新版本更新: ' + latestVersion + '，正在清理缓存...');
              }
              localStorage.removeItem(versionKey);
              console.log('[版本缓存清理] 已清除localStorage中的版本缓存，页面将显示最新版本号');
            }
          } catch (error) {
            console.warn('[版本缓存清理] 清理localStorage版本缓存时出错:', error);
          }
        </script>
      `;
      
      return html.replace('</body>', `${versionCacheScript}</body>`);
    }
  };
}