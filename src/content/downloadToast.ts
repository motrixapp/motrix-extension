export interface DownloadToastOptions {
  label: string
  locale: string
  direction: 'ltr' | 'rtl'
  /** Explicit extension theme, or null to follow the operating system. */
  theme: 'light' | 'dark' | null
}

/**
 * Render a small, non-interactive toast in the page's top corner. A download
 * added while one is visible hides it first, then slides it in again.
 *
 * Injected with `scripting.executeScript({ func })`, so it is serialized and
 * must stay self-contained: no imports or outer-scope references.
 * Styling goes through the CSSOM and Web Animations because a strict page CSP
 * may block `<style>` elements. Colors mirror the card tokens in globals.css.
 */
export function renderDownloadToast(options: DownloadToastOptions): void {
  const hostId = 'motrix-download-toast'
  const replayEvent = 'motrix-download-toast-replay'
  const visibleMs = 2500
  const transitionMs = 180
  const svgNamespace = 'http://www.w3.org/2000/svg'

  const existing = document.getElementById(hostId)
  if (existing) {
    // A live toast cancels the event to acknowledge it. One left behind by a
    // reloaded extension does not, so replace that one.
    const replay = new Event(replayEvent, { cancelable: true })
    if (!existing.dispatchEvent(replay)) return
    existing.remove()
  }

  const dark = options.theme
    ? options.theme === 'dark'
    : window.matchMedia('(prefers-color-scheme: dark)').matches
  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches

  const host = document.createElement('div')
  host.id = hostId
  host.style.cssText = [
    'all: initial',
    'position: fixed',
    'top: 16px',
    options.direction === 'rtl' ? 'left: 16px' : 'right: 16px',
    'z-index: 2147483647',
    'pointer-events: none',
  ]
    .map((declaration) => `${declaration} !important`)
    .join(';')

  const toast = document.createElement('div')
  toast.setAttribute('role', 'status')
  toast.lang = options.locale
  toast.dir = options.direction
  toast.style.cssText = `
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 14px;
    border-radius: 10px;
    border: 1px solid ${dark ? 'oklch(1 0 0 / 10%)' : 'oklch(0.922 0 0)'};
    background: ${dark ? 'oklch(0.205 0 0)' : 'oklch(1 0 0)'};
    color: ${dark ? 'oklch(0.985 0 0)' : 'oklch(0.145 0 0)'};
    box-shadow: 0 1px 2px 0 #0000000a, 0 4px 8px -6px #00000014,
      0 12px 28px -14px #0000001f;
    font: 500 14px/20px "Inter Variable", Inter, system-ui, sans-serif;
    white-space: nowrap;
  `

  const icon = document.createElementNS(svgNamespace, 'svg')
  icon.setAttribute('viewBox', '0 0 24 24')
  icon.setAttribute('width', '16')
  icon.setAttribute('height', '16')
  icon.setAttribute('fill', 'none')
  icon.setAttribute('stroke', dark ? '#24c7ee' : '#16bbe9')
  icon.setAttribute('stroke-width', '2')
  icon.setAttribute('stroke-linecap', 'round')
  icon.setAttribute('stroke-linejoin', 'round')
  icon.setAttribute('aria-hidden', 'true')
  const arrow = document.createElementNS(svgNamespace, 'path')
  arrow.setAttribute('d', 'M12 17V3M6 11l6 6 6-6')
  const tray = document.createElementNS(svgNamespace, 'path')
  tray.setAttribute('d', 'M19 21H5')
  icon.append(arrow, tray)

  const label = document.createElement('span')
  label.textContent = options.label
  toast.append(icon, label)
  host.attachShadow({ mode: 'closed' }).append(toast)
  document.documentElement.append(host)

  const hiddenFrame = reducedMotion
    ? { opacity: 0 }
    : { opacity: 0, transform: 'translateY(-8px)' }
  const visibleFrame = reducedMotion
    ? { opacity: 1 }
    : { opacity: 1, transform: 'translateY(0)' }
  let phase: 'entering' | 'visible' | 'leaving' = 'entering'
  let replayRequested = false
  let timer: ReturnType<typeof setTimeout> | undefined

  const enter = (): void => {
    phase = 'entering'
    replayRequested = false
    toast.animate([hiddenFrame, visibleFrame], {
      duration: transitionMs,
      easing: 'ease-out',
    })
    timer = setTimeout(() => {
      phase = 'visible'
      timer = setTimeout(leave, visibleMs)
    }, transitionMs)
  }
  const leave = (): void => {
    phase = 'leaving'
    clearTimeout(timer)
    const exit = toast.animate([visibleFrame, hiddenFrame], {
      duration: transitionMs,
      easing: 'ease-in',
      fill: 'forwards',
    })
    timer = setTimeout(() => {
      if (!replayRequested) {
        host.remove()
        return
      }
      exit.cancel()
      enter()
    }, transitionMs)
  }
  host.addEventListener(replayEvent, (event) => {
    event.preventDefault()
    // Downloads arriving during a transition share it, so a burst cannot
    // restart the animation midway.
    if (phase === 'entering') return
    replayRequested = true
    if (phase === 'visible') leave()
  })
  enter()
}
