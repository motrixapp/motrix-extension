import { useTranslation } from 'react-i18next'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export function DownloadNotificationStyleSelect({
  openPanel,
  panelSupported,
  disabled,
  labelledBy,
  size = 'default',
  className,
  onOpenPanelChange,
}: {
  openPanel: boolean
  panelSupported: boolean
  disabled: boolean
  labelledBy: string
  size?: 'sm' | 'default'
  className?: string
  onOpenPanelChange: (openPanel: boolean) => void
}): React.ReactElement {
  const { t } = useTranslation()
  const items = {
    small: t('options.downloadNotification.small'),
    panel: t('options.downloadNotification.panel'),
  }
  return (
    <Select
      items={items}
      // Browsers that cannot open the panel show the small toast instead.
      value={openPanel && panelSupported ? 'panel' : 'small'}
      disabled={disabled}
      onValueChange={(value) => {
        if (value !== null) onOpenPanelChange(value === 'panel')
      }}
    >
      <SelectTrigger
        size={size}
        className={className}
        aria-labelledby={labelledBy}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectItem value="small">{items.small}</SelectItem>
          <SelectItem value="panel" disabled={!panelSupported}>
            {items.panel}
          </SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
