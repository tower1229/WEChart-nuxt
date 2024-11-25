import { services } from '@/services'
import type { ApiDocuments } from '@/services/a2s.namespace'

export function useNetwork(refresh = false) {
  const netHookList = useNetHookList()
  const netHookLoading = ref(false)
  const getList = async (reload = refresh) => {
    if (reload || !netHookList.value.length) {
      netHookLoading.value = true
      const { error, data } = await services['Chain@get-chain-list']({})

      netHookList.value = data?.list || []
      netHookLoading.value = false
    }
    return netHookList.value
  }

  const getNetByChainId = (chainId: number) => {
    return computed(() => netHookList.value.find(item => item.chainId === chainId))
  }

  const getNetByNames = async (names: string[]) => {
    if (!netHookList.value.length) {
      await getList()
    }
    return getNetByNamesAsync(names)
  }

  const getNetByNamesAsync = (names: string[]) => {
    return names
      .map(name =>
        netHookList.value.find(item => item.chainName?.toLowerCase() === name.toLowerCase())
      )
      .filter(e => !!e) as ApiDocuments.proto_ChainResponse[]
  }

  return {
    get: getList,
    getNetByChainId,
    getNetByNames,
    getNetByNamesAsync
  }
}
