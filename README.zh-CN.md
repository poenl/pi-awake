**简体中文** | [English](README.md)

# pi-awake

pi 扩展：AI 运行期间阻止系统休眠，展开任务时电脑不会中途睡眠。

## 用法

安装后无需配置。AI 开始执行任务时自动持有电源断言，任务结束或退出 pi 时释放。

| 时机               | 动作                                |
| ------------------ | ----------------------------------- |
| `agent_start`      | 启动常驻 `caffeinate`，阻止闲置休眠 |
| `agent_end`        | kill 子进程，恢复正常休眠倒计时     |
| `session_shutdown` | 兜底 kill，防止进程泄漏             |

## 安装

本地路径（不复制）：

```bash
pi install /path/to/pi-awake
```

临时试用（仅当前进程）：

```bash
pi -e ./src
```

## 已知边界

- **仅 macOS 生效**：依赖系统自带的 `caffeinate`。Linux / Windows 上扩展正常加载，但不会阻止休眠，也不会报错。
- **只阻止闲置休眠**：使用无参 `caffeinate`，不阻止合盖与手动睡眠。
- **无配置项**：不写配置文件，不做平台分支。

## 开发

```bash
pnpm install
pnpm check   # tsc + eslint
pnpm test    # vitest
pnpm format  # prettier
```
