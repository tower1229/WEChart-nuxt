import { loadingBar } from '@/uComponents'

export default defineNuxtRouteMiddleware((to, from) => {
  const Pair = usePair()
  const networkHook = useNetwork()
  const pairDetail = usePairDetail()
  const globalConfigStore = useGlobalConfigStore()

  if (to.params.network && to.params.contract) {
    if (pairDetail.value?.pairAddress === to.params.contract) {
      console.log('detail middleware get cache')
      return
    }
    console.log('detail middleware work')
    loadingBar.start()
    let timer: any

    // if (process.client) {
    //   timer = setTimeout(() => {
    //     loadingBar.finish()
    //     globalConfigStore.value.currentHandleDetail = undefined
    //     return abortNavigation(new Error('detail middleware timeout'))
    //   }, 3000)
    // }

    return Promise.all([
      networkHook.getNetByNames(((to.params.network || '') as string).split(',')),
      Pair.setCurrent({
        pairMarking: `${to.params.network},${to.params.contract}`
      })
    ])
      .then(() => {
        timer = timer && clearTimeout(timer)
        loadingBar.finish()
        globalConfigStore.value.currentHandleDetail = undefined
        return
      })
      .catch(err => {
        loadingBar.finish()
        globalConfigStore.value.currentHandleDetail = undefined
        return abortNavigation(err)
      })
  }
  return
})
