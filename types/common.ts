import type { ApiDocuments } from '@/services/a2s.namespace'

export interface IPagination {
  pageSize: number
  total: number
  page: number
  loading: boolean
}

export type DataListParamsType = {
  page?: number
  size?: number
  chains?: string[]
  dexs?: string[]
  categories?: string[]
  keyword?: string
  liquidityMax?: number
  liquidityMin?: number
  pairAgeMax?: number
  pairAgeMin?: number
  timeInterval?: string
  priceChangeAbsMax?: number
  priceChangeAbsMin?: number
  priceChangeMax?: number
  priceChangeMin?: number
  txnsMax?: number
  txnsMin?: number
  txnsBuysMax?: number
  txnsBuysMin?: number
  txnsSellsMax?: number
  txnsSellsMin?: number
  volumeMax?: number
  volumeMin?: number
  viewsMax?: number
  viewsMin?: number
  volumeChangeMax?: number
  volumeChangeMin?: number
  ranks?: {
    rankBy?: string
    rankType?: number
  }[]
  or?: {
    priceChangeAbsMax?: number
    priceChangeAbsMin?: number
    priceChangeMax?: number
    priceChangeMin?: number
    timeInterval?: string
    txnsBuysMax?: number
    txnsBuysMin?: number
    txnsMax?: number
    txnsMin?: number
    txnsSellsMax?: number
    txnsSellsMin?: number
    volumeChangeMax?: number
    volumeChangeMin?: number
    volumeMax?: number
    volumeMin?: number
  }[]
  isRanking?: boolean
  // custom
  channelType?: number // main nav type
  rankBy?: string // main rank label
  rankType?: number // main rank type
  sortBy?: string // sub rank label
  sortType?: number // sub rank type
  trendType?: number // trand -> trendType
  disablePaginate?: boolean // show paginate
}

export type TradingDataItem = {
  pairAddress?: string
  pairReportIM?: any
  network?: ApiDocuments.model_Chain
  dex?: ApiDocuments.model_DEX
  pairId: string
  index: number
  tokenW0Logo?: string
  isReverse?: boolean
  tokenPair: Record<string, any>[]
  price?: number | string
  views?: number
  '5m'?: number
  '1h'?: number
  '4h'?: number
  '6h'?: number
  '24h'?: number
  Txns?: number
  Buys?: number
  Sells?: number
  Vol?: number
  Liquidity?: number
  FDV?: number
  MKTCap?: number
  createdAt?: number
  TrendsUp?: boolean
  isSearch?: boolean
}

export const DataListParamsKey = Symbol() as InjectionKey<DataListParamsType>
export type DataListParamsKeys =
  | 'page'
  | 'size'
  | 'chains'
  | 'dexs'
  | 'categories'
  | 'keyword'
  | 'liquidityMax'
  | 'liquidityMin'
  | 'pairAgeMax'
  | 'pairAgeMin'
  | 'timeInterval'
  | 'priceChangeAbsMax'
  | 'priceChangeAbsMin'
  | 'priceChangeMax'
  | 'priceChangeMin'
  | 'txnsMax'
  | 'txnsMin'
  | 'txnsBuysMax'
  | 'txnsBuysMin'
  | 'txnsSellsMax'
  | 'txnsSellsMin'
  | 'volumeMax'
  | 'volumeMin'
  | 'ranks'
  | 'or'
  | 'rankBy'
  | 'rankType'
  | 'sortBy'
  | 'sortType'
  | 'channelType'
  | 'trendType'
  | 'disablePaginate'

export type GlobalConfigType = {
  // current theme, default: light
  theme: 'light' | 'dark'
  currentExpand?: 'left' | 'center' | 'right'
  DataListCache?: TradingDataItem[]
  saveListState?: boolean
  routeInitMark?: boolean
  currentFromSearch?: boolean
  currentHandleDetail?: boolean
  DataListParams: DataListParamsType
  defaultPageSize: number
}
