import type { ApiDocuments } from '@/services/a2s.namespace'
import { GlobalConfigType } from '@/types'
import { mainNavs } from '@/blocks/DataView/MainHeader'

export const usePairIdCache = () => useState('usePairIdCache')
export const usePairDetailStore = () =>
  useState<Record<string, any>>('usePairDetailStore', () => ({}))

export const useCurrentPairMarking = () => useState<string | undefined>('useCurrentPairMarking')

export const usePairInfoCache = () =>
  useState<Record<string, any>>('usePairInfoCache', () => {
    return {}
  })

export const usePairTransactionsStore = () =>
  useState<Record<string, []>>('usePairTransactionsStore', () => ({}))

export const usePairTransactionParams = () =>
  useState<{
    offset: number
    page: number
    size: number
    chainName: string
    pairAddress: string
    totalPage?: number
    loading: boolean
  }>('usePairTransactionParams', () => ({
    offset: 0,
    page: 1,
    size: 50,
    chainName: '',
    pairAddress: '',
    loading: false
  }))

export const useGlobalConfigStore = () =>
  useState<GlobalConfigType>('useGlobalConfigStore', () => {
    const route = useRoute()
    const MainNavItem =
      route.params.network && !Array.isArray(route.params.network)
        ? mainNavs.value.find(
            item => item.name.replaceAll(' ', '').toLowerCase() === route.params.network
          )
        : undefined
    const urlChains =
      route.params.network &&
      !MainNavItem &&
      !route.params.categories &&
      !route.params.dexParameter &&
      !route.params.contract
        ? route.params.network === 'all'
          ? []
          : (route.params.network as string).split(',')
        : []
    const urlDexs =
      route.params.network && route.params.dexParameter
        ? (route.params.dexParameter as string).split(',')
        : []

    return {
      theme: route.query.theme === 'light' ? 'light' : 'dark',
      currentExpand: route.params.network && route.params.contract ? 'center' : 'left',
      DataListParams: {
        chains: urlChains,
        dexs: urlDexs,
        size: 50,
        page: 1,
        timeInterval: '24h',
        categories: [],
        channelType: 4,
        rankType: -1,
        rankBy: 'pairReportIM.lastTxAt',
        disablePaginate: false,
        trendType: 2,
        viewsMin: 0
      },
      DataListCache: [],
      saveListState: false,
      routeInitMark: true,
      defaultPageSize: 50
    }
  })

export const useDefaultPageSize = () => useState('useDefaultPageSize', () => 50)

export const useCurrentExtention = () =>
  useState<string | null>('useCurrentExtention', () => 'Search')

export const useEmbededIsStretch = () => useState<boolean>('useEmbededIsStretch', () => true)

export const useSeoMetaInfo = () =>
  useState<{
    title: string
    ogTitle: string
    description: string
    ogDescription: string
    twitterCard: 'summary' | 'summary_large_image' | 'app' | 'player'
  }>('useSeoMetaInfo', () => ({
    title: 'TokenChart.in',
    ogTitle: 'TokenChart.in',
    description:
      'A one-stop gateway of Defi provides real-time price charts and trading data analysis across multi-chains and Dexs.',
    ogDescription:
      'A one-stop gateway of Defi provides real-time price charts and trading data analysis across multi-chains and Dexs.',
    twitterCard: 'summary'
  }))

export const useNetHookList = () =>
  useState<ApiDocuments.proto_ChainResponse[]>('useNetHookList', () => [])

export const useDexHookStore = () =>
  useState<Record<string, ApiDocuments.proto_DEXResponse[]>>('useDexHookStore', () => ({}))

export const useCategoryList = () => useState<string[]>('useCategoryList', () => [])

export const useCustomDataStore = () =>
  useState<Record<string, any>>('useCustomDataStore', () => ({}))
export const useStoreInitMark = () =>
  useState<Record<string, string>>('useStoreInitMark', () => ({}))

export const useLardgeScreen = () => useState<boolean>('useLardgeScreen', () => false)

export const useTopHeaderShowMenu = () => useState<boolean>('useTopHeaderShowMenu', () => false)

export const useDePINData = () => useState<Record<string, any>>('useDePINData', () => ({}))

export const useEmbedModalIsOpen = () => useState<boolean>('useEmbedModalIsOpen', () => false)

export const useEnvType = () => useState<string>('envType', () => 'VITE_LAUNCH_URL_GOROLLUX')
