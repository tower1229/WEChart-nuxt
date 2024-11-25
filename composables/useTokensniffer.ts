export function useTokensniffer() {
  type supportedChain = {
    id: number
    name: string
    alias: string
  }

  const supportedChains = ref<supportedChain[]>([])

  if (!supportedChains.value.length) {
    fetch(`https://tokensniffer.com/api/v2/chains`)
      .then(response => response.json())
      .then(res => {
        supportedChains.value = res.result || []
      })
  }

  const check = (chainId: number, address: string) => {
    const targetIndex = supportedChains.value.map(e => e.id).indexOf(chainId)
    if (targetIndex !== -1) {
      const network = supportedChains.value[targetIndex].alias
      clientOpen(`https://tokensniffer.com/token/${network}/${address}`)
    }
  }

  const isSupport = (chainId: number) => {
    return supportedChains.value.map(e => e.id).includes(chainId)
  }

  return {
    isSupport,
    check
  }
}
