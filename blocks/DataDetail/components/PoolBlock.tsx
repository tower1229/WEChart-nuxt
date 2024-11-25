import { useTimeAgo } from '@vueuse/core'
import { UAddress } from '@/uComponents'

import { dexSwapLink } from '@/constants'
import { formatBigNumber, formatUnits } from '@/utils/number'

export default defineComponent({
  name: 'PoolBlock',
  setup(props, ctx) {
    const globalConfigStore = useGlobalConfigStore()
    const pairDetail = usePairDetail()
    const NetworkHook = useNetwork()

    const dataList = computed<any[]>(() => {
      const socketValue = pairDetail.value?.pairReportIM
      const pooledToken0 = socketValue
        ? formatUnits(
            pairDetail.value?.isReverse ? socketValue.reserve1 : socketValue.reserve0,
            pairDetail.value.tokenW0Info.decimals
          )
        : 0
      const pooledToken1 = socketValue
        ? formatUnits(
            pairDetail.value?.isReverse ? socketValue.reserve0 : socketValue.reserve1,
            pairDetail.value.tokenW1Info.decimals
          )
        : 0

      const token0ValueUSD = Number(pooledToken0) * (socketValue?.priceW0USD || 0)
      const token1ValueUSD = Number(pooledToken1) * (socketValue?.priceW1USD || 0)

      return pairDetail.value && globalConfigStore.value.DataListParams?.timeInterval && socketValue
        ? [
            {
              label: 'Network',
              content: pairDetail.value?.network?.name || '--'
            },
            {
              label: 'Pool source',
              content: (
                <>
                  Trade on
                  <span
                    class="cursor-pointer px-1 text-[#6797FF] underline"
                    onClick={() => {
                      if (pairDetail.value && pairDetail.value.dex) {
                        window.open(
                          dexSwapLink(pairDetail.value.dex, {
                            inputAddress: pairDetail.value.tokenW0,
                            outputAddress: pairDetail.value.tokenW1,
                            chainId: pairDetail.value.chainId,
                            inputSymbol: pairDetail.value.tokenW0Info?.symbol,
                            outputSymbol: pairDetail.value.tokenW1Info?.symbol
                          })
                        )
                      }
                    }}
                  >
                    {pairDetail.value?.dex?.name}
                  </span>
                  <nuxt-icon name="outlined/share" class={'text-color3 h-4 w-4 <lg:h-5 <lg:w-5'} />
                </>
              )
            },
            {
              label: (
                <span>
                  <span>{pairDetail.value?.tokenW0Info?.symbol}</span> in Pool
                </span>
              ),
              content: (
                <>
                  $<span>{formatBigNumber(token0ValueUSD)}</span>
                </>
              )
            },
            {
              label: (
                <span>
                  <span>{pairDetail.value?.tokenW1Info?.symbol}</span> in Pool
                </span>
              ),
              content: (
                <>
                  $<span>{formatBigNumber(token1ValueUSD)}</span>
                </>
              )
            },
            {
              label: 'Pair contract',
              content: (
                <UAddress
                  address={pairDetail.value.pairAddress}
                  class="w-full text-color4"
                  blockchainExplorerUrl={
                    NetworkHook.getNetByChainId(pairDetail.value.chainId).value?.explorer?.replace(
                      /\/$/,
                      ''
                    ) + '/address/'
                  }
                />
              )
            },
            {
              label: pairDetail.value?.tokenW0Info.symbol,
              content: (
                <UAddress
                  address={pairDetail.value.tokenW0Info?.contractAddress}
                  class="w-full text-color4"
                  blockchainExplorerUrl={
                    NetworkHook.getNetByChainId(
                      pairDetail.value.tokenW0Info?.chainId
                    ).value?.explorer?.replace(/\/$/, '') + '/token/'
                  }
                />
              )
            },
            {
              label: pairDetail.value?.tokenW1Info.symbol,
              content: (
                <UAddress
                  address={pairDetail.value.tokenW1Info?.contractAddress}
                  class="w-full text-color4"
                  blockchainExplorerUrl={
                    NetworkHook.getNetByChainId(
                      pairDetail.value.tokenW1Info?.chainId
                    ).value?.explorer?.replace(/\/$/, '') + '/token/'
                  }
                />
              )
            },
            {
              label: 'Created',
              content: (
                <span class="capitalize">
                  {useTimeAgo(pairDetail.value.createdAt * 1000).value}
                </span>
              )
            }
          ]
        : []
    })

    return {
      dataList
    }
  },
  render() {
    return (
      <div class="bg-color-body rounded mx-2 text-xs py-2 px-3 leading-6 <lg:text-base <lg:leading-8">
        <div class="font-bold text-sm text-color1 <lg:text-base">Pool info</div>
        {this.dataList.map(item => (
          <div class="flex items-center">
            <div class={`flex-1 mr-1 text-color3 ${item.labelClass}`}>{item.label}</div>
            <div class=" text-color4 truncate">{item.content}</div>
          </div>
        ))}
      </div>
    )
  }
})
