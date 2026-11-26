# AGENTS.md

pi 扩展：AI 运行期间阻止系统休眠。`agent_start` 持有断言，`agent_end` / `session_shutdown` 释放。

## 项目结构

- `src/index.ts`：唯一实现。模块级 `child` 保存 caffeinate 子进程；三个事件分别负责启动、释放与兜底释放
- `tests/awake.test.ts`：mock `node:child_process` 的 `spawn`，用最小 `ExtensionAPI` 替身验证生命周期

## 常用命令

- `pnpm check`：tsc + eslint（必须全绿）
- `pnpm test`：vitest（必须全绿）
- `pnpm format`：prettier 写格式

## 行为要点

- **断言必须显式释放**：无参 `caffeinate` 的电源断言不会自然过期，只靠进程存活；`agent_end` 与 `session_shutdown` 都要 kill
- **防重复持有**：`child` 非空时 `agent_start` 直接返回，避免多个 caffeinate 叠加
- **不引入平台分支**：macOS 以外 `spawn` 报 ENOENT，由 `error` 监听吞掉；功能不生效但不得崩溃
- 不写 UI、不发事件、不持久化，纯行为扩展
- 生命周期事件都在 `session_start` 之后触发，工厂函数内不启动任何资源

## 平台边界

`caffeinate` 仅 macOS 提供。Linux / Windows 上扩展加载正常，但阻止休眠不生效，属已知行为。
