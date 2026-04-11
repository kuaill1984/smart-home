# 项目开发指南

## 关于TypeScript类型检查

### 问题说明

在本项目中，直接使用`npx tsc -b`命令会报告路径别名解析错误，但`npm run build`命令却能成功执行。这是因为：

1. `npm run build`使用的是`vue-tsc --noEmit`而不是标准的`tsc`命令
2. `vue-tsc`是Vue官方提供的TypeScript检查工具，它能够正确处理Vue单文件组件(.vue)和路径别名
3. 标准的`tsc`命令无法正确识别Vue组件的类型声明和某些路径别名配置

### 正确的开发流程

请使用以下命令进行项目开发和构建：

```bash
# 开发模式启动
npm run dev

# 类型检查（推荐使用）
npm run type-check

# 构建项目
npm run build

# 预览构建结果
npm run serve
```

### 路径别名规范

为了保持一致性，项目中统一使用`@/views/`格式的路径别名，而不是`@views/`。请在所有组件导入中遵循这一规范。

### 常见问题排查

如果遇到TypeScript相关的编译错误，请先尝试：

1. 运行`npm run type-check`检查类型错误
2. 确保所有导入路径使用正确的别名格式
3. 检查tsconfig.json中的paths配置是否正确

如果问题仍然存在，可以尝试删除`node_modules`和`dist`目录，然后重新安装依赖：

```bash
rm -rf node_modules dist
npm install
```

## 其他开发注意事项

1. 请遵循项目的代码风格和规范
2. 提交代码前请运行`npm run lint`检查代码质量
3. 新功能开发完成后，请确保`npm run build`能够成功执行