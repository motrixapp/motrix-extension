import { renderDownloadToast } from '@/content/downloadToast'
import { extensionBrowser as browser } from '@/shared/browser'
import { i18n } from '@/shared/i18n'
import { getThemeOverride } from '@/shared/themeStore'

const RETRY_DELAY_MS = 300

/**
 * Show the "Downloading" toast in the window's active page. Browser-owned pages
 * (new tab, extension stores) reject script injection; callers treat that as a
 * missing toast, never as a failed download.
 */
export async function showDownloadToast(windowId: number): Promise<void> {
  const options = {
    label: i18n.t('popup.tasks.status.downloading'),
    locale: i18n.language,
    direction: i18n.dir(),
    theme: await getThemeOverride().catch(() => null),
  }
  const inject = async (): Promise<void> => {
    const [tab] = await browser.tabs.query({ active: true, windowId })
    if (tab?.id === undefined) throw new Error('no active tab')
    await browser.scripting.executeScript({
      target: { tabId: tab.id },
      func: renderDownloadToast,
      args: [options],
    })
  }
  try {
    await inject()
  } catch {
    // A download link may open a blank tab that closes once the download is
    // taken over. Try again after focus returns to the originating page.
    await new Promise<void>((resolve) => setTimeout(resolve, RETRY_DELAY_MS))
    await inject()
  }
}
