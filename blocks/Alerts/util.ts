import { useWebNotification } from '@vueuse/core'
import type { UseWebNotificationOptions } from '@vueuse/core'

export const AlertTypes = [
  {
    label: 'Goes over',
    value: 0
  },
  {
    label: 'Goes under',
    value: 1
  },
  {
    label: 'Goes up more than',
    value: 2
  },
  {
    label: 'Goes down more than',
    value: 3
  }
]

export const AlertValidMap = [
  (newValue: number, AlertValue: number) => newValue > AlertValue,
  (newValue: number, AlertValue: number) => newValue < AlertValue,
  (newValue: number, AlertValue: number, initPrice: number) => {
    console.log('alertlist trigger alert', newValue > (initPrice * (100 + AlertValue)) / 100)
    return newValue > (initPrice * (100 + AlertValue)) / 100
  },
  (newValue: number, AlertValue: number, initPrice: number) => {
    return newValue < (initPrice * (100 - AlertValue)) / 100
  }
]

export const notice = (config: UseWebNotificationOptions) => {
  const { isSupported, show } = useWebNotification(config)

  if (isSupported.value) show()
}
