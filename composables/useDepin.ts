export function useDepin() {
  const DePINData = useDePINData()

  const getData = async () => {
    await fetch(`https://metrics-api.w3bstream.com/project`)
      .then(response => response.json())
      .then(res => {
        if (Array.isArray(res)) {
          const result: Record<string, any> = {}
          res.forEach(item => {
            if (item.chainid && item.poolid) {
              result[`${item.chainid},${item.poolid.toLowerCase()}`] = item
            }
          })
          DePINData.value = result
        } else {
          console.warn('get DePIN data error')
        }
        return DePINData.value
      })
  }

  const getDePINData = (chainId?: number, pairAddress?: string) => {
    return computed(() => {
      if (chainId && pairAddress) {
        const dataKey = `${chainId},${pairAddress.toLowerCase()}`
        return DePINData.value[dataKey]
      } else {
        return undefined
      }
    })
  }

  //   init
  if (!Object.keys(DePINData.value).length) {
    getData()
  }

  return {
    get: getData,
    getDePINData
  }
}
