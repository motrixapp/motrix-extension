import type { UseFormReturn } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { DownloadNotificationStyleSelect } from '@/components/download-notification-style-select'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { FormField } from '@/components/ui/form'
import { Switch } from '@/components/ui/switch'
import { SettingSection } from '@/options/components/SettingSection'
import type { GeneralFormValues } from '@/options/tabs/schemas'
import {
  supportsAutoOpenPopup,
  supportsDownloadTakeover,
} from '@/shared/platformCapabilities'

export function DownloadNotificationSection({
  form,
}: {
  form: UseFormReturn<GeneralFormValues>
}): React.ReactElement {
  const { t } = useTranslation()
  const panelSupported = supportsAutoOpenPopup()
  const enabled = form.watch('showDownloadNotification')
  return (
    <SettingSection>
      <FieldGroup>
        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel
              id="general-download-notification-label"
              htmlFor="general-download-notification"
            >
              {t('options.downloadNotification.title')}
            </FieldLabel>
            <FieldDescription id="general-download-notification-description">
              {t('options.downloadNotification.description')}
            </FieldDescription>
            {!panelSupported && (
              <FieldDescription id="general-download-notification-unsupported">
                {t(
                  supportsDownloadTakeover()
                    ? 'options.taskPanel.unsupported'
                    : 'safari.unsupportedFeature'
                )}
              </FieldDescription>
            )}
          </FieldContent>
          <div className="flex shrink-0 items-center gap-3">
            <FormField
              control={form.control}
              name="openTaskPanelAfterSubmit"
              render={({ field }) => (
                <DownloadNotificationStyleSelect
                  labelledBy="general-download-notification-label"
                  openPanel={field.value}
                  panelSupported={panelSupported}
                  disabled={!enabled}
                  onOpenPanelChange={field.onChange}
                />
              )}
            />
            <FormField
              control={form.control}
              name="showDownloadNotification"
              render={({ field }) => (
                <Switch
                  id="general-download-notification"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  aria-describedby={
                    panelSupported
                      ? 'general-download-notification-description'
                      : 'general-download-notification-description general-download-notification-unsupported'
                  }
                />
              )}
            />
          </div>
        </Field>
      </FieldGroup>
    </SettingSection>
  )
}
