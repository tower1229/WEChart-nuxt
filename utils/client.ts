import { useUrlSearchParams } from '@vueuse/core'

export const clientOpen = (url: string) => {
  if (process.client) {
    window.open(url, '_blank')
  }
}

export const urlParams = useUrlSearchParams('history')

export const useEmbedMode = () =>
  computed(() => (process.client ? new URL(location.href).searchParams.get('embed') == '1' : false))
