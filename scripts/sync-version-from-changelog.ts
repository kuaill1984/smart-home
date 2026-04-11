import path from 'path';
import fs from 'fs';

/**
 * 从changeLog.ts获取最新版本号并更新package.json
 * 这个脚本会读取src/mock/upgrade/changeLog.ts中的最新版本号，并更新package.json中的version字段
 */
function syncVersionFromChangeLog() {
  try {
    const rootDir = process.cwd();
    
    // 读取changeLog.ts文件
    const changeLogPath = path.resolve(rootDir, 'src', 'mock', 'upgrade', 'changeLog.ts');
    const changeLogContent = fs.readFileSync(changeLogPath, 'utf-8');
    
    // 提取upgradeLogList数组内容
    const logListMatch = changeLogContent.match(/export\s+const\s+upgradeLogList\s+=\s+ref<UpgradeLog\[\]\>\(\[(.*?)\]\)/s);
    
    if (!logListMatch || !logListMatch[1]) {
      throw new Error('未能找到upgradeLogList数组');
    }
    
    // 解析版本记录
    const logListContent = logListMatch[1];
    const versionEntries = logListContent.split('{').filter(entry => entry.trim().length > 0);
    
    if (versionEntries.length === 0) {
      throw new Error('changeLog中没有找到版本记录');
    }
    
    // 提取最新版本号（第一个条目）
    const latestVersionEntry = versionEntries[0];
    const versionMatch = latestVersionEntry.match(/version:\s*['"]([^'"]+)['"]/);
    
    if (!versionMatch || !versionMatch[1]) {
      throw new Error('未能从最新版本记录中提取版本号');
    }
    
    const latestVersion = versionMatch[1];
    //console.log(`从changeLog.ts中获取到的最新版本号: ${latestVersion}`);
    
    // 读取package.json
    const packageJsonPath = path.resolve(rootDir, 'package.json');
    const packageJsonContent = fs.readFileSync(packageJsonPath, 'utf-8');
    const packageJson = JSON.parse(packageJsonContent);
    
    // 移除版本号中的v前缀，符合npm标准格式
    const versionWithoutPrefix = latestVersion.startsWith('v') ? latestVersion.substring(1) : latestVersion;
    packageJson.version = versionWithoutPrefix;
    
    // 写回package.json
    fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2), 'utf-8');
    
    console.log(`更新package.json版本号为: ${versionWithoutPrefix}`);
    
    // 创建版本更新标记文件，用于通知客户端清理缓存
    const versionUpdateFlagPath = path.resolve(rootDir, 'node_modules', '.version-update-flag');
    fs.writeFileSync(versionUpdateFlagPath, JSON.stringify({
      version: latestVersion,
      timestamp: new Date().toISOString()
    }));
    
    //console.log('已创建版本更新标记文件，开发服务器启动时会自动通知客户端清理缓存');
    //console.log('版本号更新后，刷新页面即可看到最新版本号，无需重启服务器');
    
  } catch (error) {
    console.error('同步版本号失败:', (error as Error).message);
    process.exit(1);
  }
}

syncVersionFromChangeLog();