import { services } from '@/services'

export const usePairDetail = () => {
  const route = useRoute()
  const PairDetailStore = usePairDetailStore()
  return computed(() =>
    route.params.contract ? PairDetailStore.value[route.params.contract as string] : undefined
  )
}

export const usePairTransactions = () => {
  const route = useRoute()
  const PairTransactionsStore = usePairTransactionsStore()
  return computed(() =>
    route.params.contract ? PairTransactionsStore.value[route.params.contract as string] : undefined
  )
}

export const usePair = (pairParam?: { pairMarking?: string; pairId?: string }) => {
  const getDetail = async (pairId: string, isSearch?: boolean) => {
    if (pairId) {
      const { error, data } = await services['Pair@get-pair-info']({
        pairId,
        isSearch: isSearch ? '1' : '0'
      })
      if (!error) {
        return data
      }
    }

    return Promise.reject()
  }

  const getDetailByAddress = async (pairMarking: string, isSearch?: boolean) => {
    const { data } = await services['Pair@get-pair-info-by-address']({
      chainName: pairMarking.split(',')[0],
      pairAddress: pairMarking.split(',')[1],
      isSearch: isSearch ? '1' : '0'
    })
    if (data) {
      console.log(
        'usePair setCurrent call 3: getDetailByAddress() return ',
        JSON.stringify(data).slice(0, 20),
        process.client
      )
      return data
    } else {
      return Promise.reject(data)
    }
  }
  const pairInfoCache = ref<Record<string, any>>({})
  const PairDetailStore = usePairDetailStore()
  const currentPairMarking = useCurrentPairMarking()
  const pairIdCache = usePairIdCache()

  const globalConfigStore = useGlobalConfigStore()

  const router = useRouter()

  const theDetail = ref()
  if (pairParam?.pairMarking) {
    // `network,pairAddress`
    if (pairInfoCache.value[pairParam.pairMarking]) {
      theDetail.value = pairInfoCache.value[pairParam.pairMarking]
    } else {
      getDetailByAddress(pairParam.pairMarking).then(data => {
        theDetail.value = data
        pairInfoCache.value[pairParam.pairMarking as string] = data
      })
    }
  } else if (pairParam?.pairId) {
    if (pairInfoCache.value[pairParam.pairId]) {
      theDetail.value = pairInfoCache.value[pairParam.pairId]
    } else {
      getDetail(pairParam.pairId).then(data => {
        theDetail.value = data
        pairInfoCache.value[pairParam.pairId as string] = data
      })
    }
  }
  //
  const routeToDetail = (row: any, isSearch?: boolean) => {
    if (globalConfigStore.value.currentHandleDetail) {
      return
    }
    const route = useRoute()
    globalConfigStore.value.currentFromSearch = !!isSearch

    globalConfigStore.value.currentHandleDetail = row.pairAddress
    if (row.network.chainName && row.pairAddress) {
      const routeAddress = `/${row.network.chainName}/pair/${row.pairAddress}`

      if (route.params.contract) {
        router.replace(routeAddress)
      } else {
        router.push(routeAddress)
      }
    } else {
      console.warn('data not ready')
    }
  }

  const setCurrent = async (currentPair: { pairMarking: string }) => {
    if (currentPairMarking.value !== currentPair.pairMarking) {
      currentPairMarking.value = currentPair.pairMarking
    }

    console.log(
      'usePair setCurrent call 1:',
      currentPairMarking.value,
      process.client,
      JSON.stringify(PairDetailStore.value[currentPairMarking.value?.split(',')[1]] || {}).slice(
        0,
        20
      )
    )
    if (currentPairMarking.value && pairIdCache.value !== currentPairMarking.value) {
      pairIdCache.value = currentPairMarking.value
      console.log('usePair setCurrent call 2:', currentPairMarking.value)
      const [transactions, detail] = await Promise.all([
        fetchTransactionData(true),
        getDetailByAddress(currentPairMarking.value, globalConfigStore.value.currentFromSearch)
      ])

      // save detail
      PairDetailStore.value[currentPairMarking.value?.split(',')[1]] = {
        ...detail,
        isReverse: detail ? detail.tokenW0 !== detail.token0?.contractAddress : false
      } as any

      console.log(
        'usePair setCurrent call 4:',
        JSON.stringify(detail).slice(0, 20),
        JSON.stringify(transactions).slice(0, 20)
      )
      return PairDetailStore.value[currentPairMarking.value?.split(',')[1]]
    }
    return PairDetailStore.value[currentPairMarking.value?.split(',')[1]]
  }

  const queryParam = usePairTransactionParams()
  const PairTransactionsStore = usePairTransactionsStore()
  const fetchTransactionData = async function (reload?: boolean, extendData?: Record<string, any>) {
    if (currentPairMarking.value) {
      queryParam.value.loading = true
      if (reload) {
        queryParam.value.offset = 0
        queryParam.value.page = 1
        queryParam.value.chainName = currentPairMarking.value.split(',')[0] || ''
        queryParam.value.pairAddress = currentPairMarking.value.split(',')[1] || ''
      }
      // const { error, data } = await services['Pair@get-pair-transaction-list'](queryParam.value)

      const { error, data } = await services['Pair@get-pair-transaction-list-by-address']({
        ...queryParam.value,
        ...(extendData || {})
      })

      queryParam.value.loading = false
      if (!error) {
        PairTransactionsStore.value[currentPairMarking.value.split(',')[1]] = data?.list || []

        queryParam.value.totalPage = data.total || 0
      }
      return PairTransactionsStore.value[currentPairMarking.value.split(',')[1]]
    }
  }

  return {
    routeToDetail,
    setCurrent,
    theDetail,
    fetchTransactionData
  }
}
