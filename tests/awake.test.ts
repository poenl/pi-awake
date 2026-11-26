import { EventEmitter } from 'node:events'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import type { ExtensionAPI } from '@earendil-works/pi-coding-agent'

// spawn 用 mock 顶掉，避免测试真的启动 caffeinate，也便于断言调用次数。
const spawnMock = vi.hoisted(() => vi.fn())
vi.mock('node:child_process', () => ({ spawn: spawnMock }))

/** 假子进程：只提供源码用到的 kill 与事件能力。 */
type FakeChild = EventEmitter & { kill: ReturnType<typeof vi.fn> }

/** 事件处理器签名：本扩展只用无参处理器。 */
type Handler = () => void

/** 最小 ExtensionAPI 替身，只记录 on 注册的处理器。 */
function createRuntime(): { pi: ExtensionAPI; emit: (event: string) => void } {
  const handlers = new Map<string, Handler>()
  const pi = {
    on(event: string, handler: Handler) {
      handlers.set(event, handler)
      return () => handlers.delete(event)
    }
  } as unknown as ExtensionAPI
  return { pi, emit: (event) => handlers.get(event)?.() }
}

/** 动态导入扩展，配合 resetModules 让每个用例拿到独立的模块级 child 状态。 */
async function loadExtension() {
  const { default: awakeExtension } = await import('../src/index')
  return awakeExtension
}

beforeEach(() => {
  vi.resetModules()
  spawnMock.mockReset()
})

describe('pi-awake', () => {
  test('agent_start 只 spawn 一次 caffeinate', async () => {
    const child = new EventEmitter() as FakeChild
    child.kill = vi.fn()
    spawnMock.mockReturnValue(child)

    const { pi, emit } = createRuntime()
    ;(await loadExtension())(pi)

    emit('agent_start')
    emit('agent_start')

    expect(spawnMock).toHaveBeenCalledTimes(1)
    expect(spawnMock).toHaveBeenCalledWith('caffeinate', { stdio: 'ignore' })
  })

  test('agent_end 释放子进程并允许下次重新持有', async () => {
    const first = new EventEmitter() as FakeChild
    const second = new EventEmitter() as FakeChild
    first.kill = vi.fn()
    second.kill = vi.fn()
    spawnMock.mockReturnValueOnce(first).mockReturnValueOnce(second)

    const { pi, emit } = createRuntime()
    ;(await loadExtension())(pi)

    emit('agent_start')
    emit('agent_end')
    expect(first.kill).toHaveBeenCalledTimes(1)

    // 释放后允许重新 spawn，证明状态已被清空。
    emit('agent_start')
    expect(spawnMock).toHaveBeenCalledTimes(2)
  })

  test('session_shutdown 兜底释放子进程', async () => {
    const child = new EventEmitter() as FakeChild
    child.kill = vi.fn()
    spawnMock.mockReturnValue(child)

    const { pi, emit } = createRuntime()
    ;(await loadExtension())(pi)

    emit('agent_start')
    emit('session_shutdown')

    expect(child.kill).toHaveBeenCalledTimes(1)
  })

  test('子进程 error 事件被吞掉，不向上抛错', async () => {
    const child = new EventEmitter() as FakeChild
    child.kill = vi.fn()
    spawnMock.mockReturnValue(child)

    const { pi, emit } = createRuntime()
    ;(await loadExtension())(pi)

    emit('agent_start')
    expect(() => child.emit('error', new Error('ENOENT'))).not.toThrow()
  })
})
