import { ref } from 'vue'
import type { ExportFormat } from '@/types/export'

const isExportDialogOpen = ref(false)
const exportDialogFormat = ref<ExportFormat>('csv')

export function useExportDialog() {
  /** Opens the export dialog. The last used format is kept when omitted. */
  function openExportDialog(format?: ExportFormat) {
    if (format) exportDialogFormat.value = format
    isExportDialogOpen.value = true
  }

  function closeExportDialog() {
    isExportDialogOpen.value = false
  }

  return {
    isExportDialogOpen,
    exportDialogFormat,
    openExportDialog,
    closeExportDialog
  }
}
