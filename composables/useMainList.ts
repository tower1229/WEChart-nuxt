import { TradingDataItem } from '@/types'

export const useMainList = () => useState<TradingDataItem[]>('useMainList', () => [])

export const useMainListTotal = () => useState<number>('useMainListTotal', () => 0)
