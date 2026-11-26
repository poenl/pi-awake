[简体中文](README.zh-CN.md) | **English**

# pi-awake

A pi extension that keeps the machine awake while the agent is running, so long tasks don't get interrupted by idle sleep.

## Usage

No configuration. The extension holds a power assertion while the agent works and releases it when the run ends or pi exits.

| Event              | Action                                                |
| ------------------ | ----------------------------------------------------- |
| `agent_start`      | Spawn a long-lived `caffeinate` to prevent idle sleep |
| `agent_end`        | Kill the child process, restoring normal sleep        |
| `session_shutdown` | Fallback kill, preventing leaked processes            |

## Install

Local path (no copy):

```bash
pi install /path/to/pi-awake
```

Temporary trial (current process only):

```bash
pi -e ./src
```

## Known limitations

- **macOS only**: relies on the system `caffeinate` command. On Linux / Windows the extension loads fine but does not prevent sleep, and does not error.
- **Idle sleep only**: uses `caffeinate` without flags, so lid close and manual sleep still work.
- **No configuration**: no config file, no platform branching.

## Development

```bash
pnpm install
pnpm check   # tsc + eslint
pnpm test    # vitest
pnpm format  # prettier
```
