import DetailHeaderSkeleton from './DetailHeaderSkeleton'
import AddToWatchList from '@/components/AddToWatchList'
import DynamicNumber from '@/components/DynamicNumber'
import { default as Overlap, nodeItem } from '@/components/Overlap'
import {
  formatCurrencyWithClearZero,
  formatCurrencyWithUnitAndClearZero,
  formatBigNumber,
  formatUnits
} from '@/utils/number'
import { getTimeDataFromSocketValue } from '@/utils/trading'

export default defineComponent({
  name: 'DetailHeader',
  setup() {
    const route = useRoute()
    const globalConfigStore = useGlobalConfigStore()
    const pairDetail = usePairDetail()
    const headerCellData = computed(() => {
      const socketValue = pairDetail.value?.pairReportIM

      return globalConfigStore.value.DataListParams && socketValue
        ? [
            {
              label: 'Price USD',
              value: (
                <DynamicNumber
                  class="font-bold !text-left  !text-color2"
                  value={formatCurrencyWithClearZero(socketValue.priceW0USD || 0, 6)}
                  prefix="$"
                  relativeSymbol={true}
                />
              ),
              class: '!text-left'
            },
            {
              label: `Price ${pairDetail.value?.tokenW1Info?.symbol}`,
              value: (
                <DynamicNumber
                  class="!text-color2"
                  value={formatCurrencyWithClearZero(
                    formatUnits(socketValue.priceW0 || 0, pairDetail.value?.tokenW1Info?.decimals),
                    6
                  )}
                  relativeSymbol={true}
                />
              )
            },
            {
              label: '24h High',
              value: (
                <span class="text-color2">
                  {formatCurrencyWithUnitAndClearZero(
                    getTimeDataFromSocketValue(socketValue, '24h')?.priceHigh,
                    6
                  )}
                </span>
              )
            },
            {
              label: '24h Low',
              value: (
                <span class="text-color2">
                  {formatCurrencyWithUnitAndClearZero(
                    getTimeDataFromSocketValue(socketValue, '24h')?.priceLow,
                    6
                  )}
                </span>
              )
            },
            {
              label: '5m',
              value: (
                <DynamicNumber
                  value={formatBigNumber(
                    (getTimeDataFromSocketValue(socketValue, '5m')?.priceChange || 0) * 100
                  )}
                  suffix="%"
                  symbol={getTimeDataFromSocketValue(socketValue, '5m')?.priceChange || 0}
                  class="!text-left"
                />
              ),
              class: '!text-left'
            },
            {
              label: '1h',
              value: (
                <DynamicNumber
                  value={formatBigNumber(
                    (getTimeDataFromSocketValue(socketValue, '1h')?.priceChange || 0) * 100
                  )}
                  suffix="%"
                  symbol={getTimeDataFromSocketValue(socketValue, '1h')?.priceChange || 0}
                />
              )
            },
            {
              label: '6h',
              value: (
                <DynamicNumber
                  value={formatBigNumber(
                    (getTimeDataFromSocketValue(socketValue, '6h')?.priceChange || 0) * 100
                  )}
                  suffix="%"
                  symbol={getTimeDataFromSocketValue(socketValue, '6h')?.priceChange || 0}
                />
              )
            },
            {
              label: '24h',
              value: (
                <DynamicNumber
                  value={formatBigNumber(
                    (getTimeDataFromSocketValue(socketValue, '24h')?.priceChange || 0) * 100
                  )}
                  suffix="%"
                  symbol={getTimeDataFromSocketValue(socketValue, '24h')?.priceChange || 0}
                />
              )
            }
          ]
        : []
    })
    const router = useRouter()
    const closeDetail = async () => {
      if (history.state?.back) {
        router.push(history.state?.back)
      } else {
        router.replace('/')
      }
    }

    return {
      headerCellData,
      closeDetail,
      pairDetail,
      globalConfigStore,
      route
    }
  },
  render() {
    return (
      <div class="bg-color-body border-color-border flex border-b-1 h-16 px-2.5 top-0 z-10 items-center sticky">
        {this.route.query.embed === '1' ? null : (
          <nuxt-icon
            name="outlined/arrow-left"
            class="h-4 text-color3 w-4"
            filled
            onClick={this.closeDetail}
          />
        )}
        {this.pairDetail ? (
          <Overlap
            noOverlap
            class="rounded-full h-8 ml-3 w-8 overflow-hidden"
            nodes={[
              this.pairDetail?.tokenW0Logo
                ? { logo: this.pairDetail?.tokenW0Logo }
                : this.pairDetail?.network
            ].map(e => {
              return {
                ...(e || {}),
                icon: e?.logo
              } as nodeItem
            })}
          />
        ) : null}
        {this.pairDetail ? (
          <div class="flex-1 mr-2 pl-2">
            <div class="font-700 h-6 text-lg text-color1 leading-6 whitespace-nowrap">
              {this.pairDetail?.tokenW0Info?.symbol}
              <span class="text-color2"> /{this.pairDetail?.tokenW1Info?.symbol}</span>
            </div>
            <div class="h-5 text-sm text-color3 leading-5 whitespace-nowrap">
              {this.pairDetail?.network?.name} / {this.pairDetail?.dex?.name}
            </div>
          </div>
        ) : (
          <DetailHeaderSkeleton />
        )}

        {!!this.pairDetail?.id && (
          <AddToWatchList pairId={this.pairDetail?.id} iconClass="h-8 w-8 text-primary mx-1" />
        )}
      </div>
    )
  }
})
