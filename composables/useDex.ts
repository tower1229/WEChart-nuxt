import { services } from '@/services'
import type { ApiDocuments } from '@/services/a2s.namespace'

export function useDex() {
  const dexHookStore = useDexHookStore()

  const getData = async (chains?: string[], ad?: number, reload?: boolean) => {
    const chainsKey = [chains?.join(',') || 'all', ad || 0, reload || false].join('-')
    if (Array.isArray(dexHookStore.value[chainsKey]) && !reload) {
      return dexHookStore.value[chainsKey]
    } else {
      const { error, data } = await services['DEX@get-dex-list']({
        chains,
        ad: ad || 0
      } as any)
      dexHookStore.value[chainsKey] = data?.list || []
      return dexHookStore.value[chainsKey]
    }
  }

  const getDexById = async (ids: string | string[]) => {
    if (!Object.keys(dexHookStore.value).length) {
      await getData()
    }
    const idArray = Array.isArray(ids) ? ids : [ids]
    const allDexs = Object.keys(dexHookStore.value)
      .map(e => dexHookStore.value[e])
      .flat()
    return idArray
      .map(dexId => allDexs.find(item => item.id === dexId))
      .filter(e => !!e) as ApiDocuments.proto_DEXResponse[]
  }

  return {
    get: getData,
    getDexById
  }
}
