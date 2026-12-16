import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import {
  type DownloadToastOptions,
  renderDownloadToast,
} from '@/content/downloadToast'

const options: DownloadToastOptions = {
  label: 'Downloading',
  locale: 'en-US',
  direction: 'ltr',
  theme: 'dark',
}
let transitions: string[] = []
const toasts = () => document.querySelectorAll('#motrix-download-toast')

beforeEach(() => {
  vi.useFakeTimers()
  transitions = []
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  Element.prototype.animate = vi.fn((frames) => {
    const [firstFrame] = frames as Keyframe[]
    transitions.push(firstFrame?.opacity === 0 ? 'enter' : 'leave')
    return { cancel: () => transitions.push('reset') } as unknown as Animation
  })
})

afterEach(() => {
  vi.runAllTimers()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  Reflect.deleteProperty(Element.prototype, 'animate')
  for (const toast of toasts()) toast.remove()
})

it('hides a visible toast before sliding in again, then removes it', () => {
  renderDownloadToast(options)
  vi.advanceTimersByTime(1000)
  renderDownloadToast(options)
  expect(transitions).toEqual(['enter', 'leave'])
  vi.advanceTimersByTime(180)
  expect(transitions).toEqual(['enter', 'leave', 'reset', 'enter'])
  expect(toasts()).toHaveLength(1)
  vi.advanceTimersByTime(180 + 2500 + 180)
  expect(toasts()).toHaveLength(0)
})

it('merges downloads that arrive during a transition', () => {
  for (let i = 0; i < 5; i++) renderDownloadToast(options)
  expect(transitions).toEqual(['enter'])
  vi.advanceTimersByTime(1000)
  for (let i = 0; i < 5; i++) renderDownloadToast(options)
  vi.advanceTimersByTime(180)
  expect(transitions).toEqual(['enter', 'leave', 'reset', 'enter'])
  expect(toasts()).toHaveLength(1)
})

it('replaces a toast left behind by a reloaded extension', () => {
  const orphan = document.createElement('div')
  orphan.id = 'motrix-download-toast'
  document.documentElement.append(orphan)
  renderDownloadToast(options)
  expect(orphan.isConnected).toBe(false)
  expect(toasts()).toHaveLength(1)
})
