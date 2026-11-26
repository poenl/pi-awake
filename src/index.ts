import type { ExtensionAPI } from '@earendil-works/pi-coding-agent'
import { spawn, type ChildProcess } from 'node:child_process'

/**
 * pi-awake — AI 运行期间阻止系统休眠的扩展。
 *
 * 机制：
 * - agent_start：spawn 常驻 caffeinate（无参数即“防止闲置休眠”断言，持有到进程被杀）。
 * - agent_end / session_shutdown：显式 kill 释放，恢复正常休眠倒计时。
 *
 * 断言不会自然过期，释放必须显式 kill；session_shutdown 兜底，
 * 防止 AI 未收尾就退出 pi 时泄漏进程。
 *
 * 平台边界：caffeinate 是 macOS 专属命令，其他平台 spawn 会失败，
 * 由 error 监听吞掉，功能不生效但不影响 pi 运行。
 */
let child: ChildProcess | undefined

export default function (pi: ExtensionAPI) {
  pi.on('agent_start', () => {
    if (child) return // 已在持有中，防重复 spawn
    child = spawn('caffeinate', { stdio: 'ignore' })
    child.on('error', () => {}) // 防 ENOENT 未处理 'error' 事件崩溃（非 macOS 无 caffeinate 时）
  })

  pi.on('agent_end', () => {
    child?.kill() // 释放断言，恢复系统默认休眠行为
    child = undefined
  })

  pi.on('session_shutdown', () => {
    child?.kill() // 兜底：AI 未正常收尾退出 pi 时也要释放
    child = undefined
  })
}
