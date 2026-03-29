# Cook Workspace

`Base_React` 现在是一个单一用途的 cook 网页工具仓库，用于管理家常菜、吃饭记录、菜价和周期性菜单计划。

## 功能

- 今日推荐：按冷却天数和最近食用时间给出当天建议
- 菜品管理：维护菜名、步骤、必需原料和可选原料
- 吃饭记录：记录今天或历史日期吃了什么
- 计划生成：生成 7 天和 30 天菜单
- 菜价管理：按 500g 维护原料价格，自动计算菜品成本
- 数据管理：支持完整备份导入导出、单独导入菜品或菜价、单菜品 JSON 编辑
- 主题切换：仅保留 `rainforest` 和 `neutral`

## 运行

```sh
cmd /c npm install
cmd /c npm run dev
```

开发地址默认是 `http://localhost:8080/`。

其他命令：

```sh
cmd /c npm run test
cmd /c npm run lint
cmd /c npm run build
```

## 目录

```text
src/
  features/cook/      # cook 领域模型、状态、算法、页面和编辑器
  design-system/      # 主题 token、provider、基础原语
  components/ui/      # 第三方集成组件，例如 sonner
  hooks/              # 通用 hooks
  lib/                # 工具函数
  pages/              # 路由页
public/               # 静态资源
```

## 数据

- 数据保存在浏览器 `localStorage`
- 默认存储 key 是 `cook_app_v1`
- 不接后端，不做账户体系，不做跨设备同步
- 导出格式固定为 `{ dishes, logs, prices }`

## 仓库说明

- 这个仓库不再包含设计系统展示页、博客模板或工具模板演示源码
- GitHub 上传时请直接以当前 `Base_React` 目录作为仓库根目录
