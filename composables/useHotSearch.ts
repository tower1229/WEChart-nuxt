import { TradingDataItem } from '@/types'
import { services } from '@/services'

export function useHotSearch() {
  const hotPairList = useState<TradingDataItem[]>('hotPairList', () => [])
  const hotPairLoading = ref(false)
  const getHotPair = async (reload?: boolean) => {
    if (hotPairList.value.length && !reload) {
      return
    }
    hotPairLoading.value = true
    const { error, data } = await services['Pair@get-top-search']({
      limit: 10
    })
    if (!error) {
      hotPairList.value = data.list || []
    }
    hotPairLoading.value = false
  }

  getHotPair()

  return {
    hotPair: hotPairList,
    loading: hotPairLoading
  }
}
