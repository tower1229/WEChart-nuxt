import CustomizeFilter from './components/CustomizeFilter'
import { setChannelFilter } from '@/blocks/DataView/MainHeader'
import { useSocketStore } from '@/stores'
import { USelect } from '@/uComponents'
import { formatBigNumber, formatCurrency } from '@/utils/number'
import { timeRangeToSocketMap, resolutionLabel } from '@/utils/trading'

const footerCellClass =
  'border-l-1 border-color-border 2xl:px-7 px-3 leading-6 <lg:leading-12 cursor-pointer hover:text-color4 select-none'
const footerCellIconClass = 'w-3 h-3 align-middle mx-1 -mt-[2px]'
const footerListCellClass =
  '2xl:px-7 px-3 border-r-1 border-color-border cursor-default h-full leading-6'

type statusType = {
  networks?: number
  dexs?: number
  pools?: number
  tokens?: number
} & Record<
  resolutionLabel,
  {
    txns?: number
    volume?: number
  }
>

export default defineComponent({
  name: 'MainFooter',
  setup() {
    const globalConfigStore = useGlobalConfigStore()
    const SocketStore = useSocketStore()
    const LardgeScreen = useLardgeScreen()

    const formData = ref({
      range: globalConfigStore.value.DataListParams?.timeInterval || '24h'
    })

    watch(
      () => formData.value,
      () => {
        if (globalConfigStore.value.DataListParams) {
          globalConfigStore.value.DataListParams.timeInterval = formData.value.range
        }
      },
      {
        deep: true
      }
    )

    const rangeData = ref([
      {
        label: 'Last 5 mins',
        value: '5m'
      },
      {
        label: 'Last 1 hour',
        value: '1h'
      },
      {
        label: 'Last 4 hours',
        value: '4h'
      },
      {
        label: 'Last 6 hours',
        value: '6h'
      },
      {
        label: 'Last 24 hours',
        value: '24h'
      }
    ])

    const stats = ref<statusType | undefined>()
    // socket subscribe list-stats
    if (process.client) {
      onMounted(() => {
        setTimeout(() => {
          SocketStore.init()?.then(socket => {
            SocketStore.subscribe('list-stats', undefined, msg => {
              const wsData = msg.data.value
              let newData: any = {}
              if (wsData.period) {
                newData[wsData.period as resolutionLabel] = wsData
              } else {
                newData = wsData
              }
              stats.value = Object.assign({}, stats.value, newData)
            })
          })
        }, 0)
      })
    }

    onBeforeUnmount(() => {
      SocketStore.unsubscribe('list-stats')
    })

    const customeConditions = computed(() => {
      let result = 0
      if (globalConfigStore.value.DataListParams?.chains?.length) {
        result++
      }
      if (globalConfigStore.value.DataListParams?.dexs?.length) {
        result++
      }
      if (
        globalConfigStore.value.DataListParams?.txnsMax ||
        globalConfigStore.value.DataListParams?.txnsBuysMax ||
        globalConfigStore.value.DataListParams?.txnsSellsMax
      ) {
        result++
      }
      if (
        globalConfigStore.value.DataListParams?.txnsMin ||
        globalConfigStore.value.DataListParams?.txnsBuysMin ||
        globalConfigStore.value.DataListParams?.txnsSellsMin
      ) {
        result++
      }
      if (globalConfigStore.value.DataListParams?.liquidityMin) {
        result++
      }
      if (globalConfigStore.value.DataListParams?.liquidityMax) {
        result++
      }
      if (globalConfigStore.value.DataListParams?.volumeMin) {
        result++
      }
      if (globalConfigStore.value.DataListParams?.volumeMax) {
        result++
      }
      if (globalConfigStore.value.DataListParams?.priceChangeMin) {
        result++
      }
      if (globalConfigStore.value.DataListParams?.priceChangeMax) {
        result++
      }
      if (globalConfigStore.value.DataListParams?.pairAgeMin) {
        result++
      }
      if (globalConfigStore.value.DataListParams?.pairAgeMax) {
        result++
      }

      return result
    })

    const TxnsAnimate = computed(() =>
      formatCurrency(
        Math.ceil(
          stats.value
            ? stats.value[
                timeRangeToSocketMap(
                  globalConfigStore.value.DataListParams?.timeInterval as string
                ) as resolutionLabel
              ]?.txns || 0
            : 0
        )
      )
    )

    const valumAnimate = computed(() =>
      formatBigNumber(
        Math.ceil(
          stats.value
            ? stats.value[
                timeRangeToSocketMap(
                  globalConfigStore.value.DataListParams?.timeInterval as string
                ) as resolutionLabel
              ]?.volume || 0
            : 0
        )
      )
    )

    return {
      globalConfigStore,
      formData,
      rangeData,
      stats,
      customeConditions,
      TxnsAnimate,
      valumAnimate,
      LardgeScreen
    }
  },
  render() {
    const updateTimeRealy = () => {
      if (
        this.globalConfigStore.DataListParams?.channelType &&
        this.globalConfigStore.DataListParams?.timeInterval
      ) {
        Object.assign(
          this.globalConfigStore.DataListParams,
          setChannelFilter(
            this.globalConfigStore.DataListParams.channelType,
            this.globalConfigStore.DataListParams.timeInterval
          )
        )
      }
    }

    return (!this.LardgeScreen || this.globalConfigStore.currentExpand === 'left') &&
      this.globalConfigStore.DataListParams ? (
      <div
        class={`border-color-border flex border-t-1 h-6 <lg:h-12 text-xs <lg:text-sm text-color3 ${
          this.$attrs.class || ''
        }`}
      >
        {this.LardgeScreen && (
          <ul class="flex flex-1 items-center">
            {/* {[2, 3, 6].indexOf(this.globalConfigStore.DataListParams?.channelType || 0) !== -1 && (
              <> */}
            <li class={footerListCellClass} title="Tokens">
              Tokens:
              <span class="px-1 text-color4">
                {this.stats?.tokens ? formatCurrency(this.stats?.tokens) : '--'}
              </span>
            </li>
            <li class={footerListCellClass}>
              Networks:
              <span class="px-1 text-color4">
                {this.stats?.networks ? formatCurrency(this.stats?.networks) : '--'}
              </span>
            </li>
            <li class={footerListCellClass}>
              Dexes:
              <span class="px-1 text-color4">
                {this.stats?.dexs ? formatCurrency(this.stats?.dexs) : '--'}
              </span>
            </li>
            <li class={footerListCellClass}>
              Pools:
              <span class="px-1 text-color4">
                {this.stats?.pools ? formatCurrency(this.stats?.pools) : '--'}
              </span>
            </li>
            {/* </>
            )} */}
          </ul>
        )}
        {this.LardgeScreen && (
          <ul class="flex items-center">
            <li class={footerListCellClass + ' border-r-0 border-l-1'}>
              <span>{this.globalConfigStore.DataListParams.timeInterval}</span> Txns:
              <span class="px-1 text-color4">{this.TxnsAnimate}</span>
            </li>
            <li class={footerListCellClass + ' border-r-0 border-l-1'}>
              <span>{this.globalConfigStore.DataListParams.timeInterval}</span> Volume:
              <span class="px-1 text-color4">{this.valumAnimate}</span>
            </li>
          </ul>
        )}
        <div class={`border-l-1 border-color-border <lg:flex-1 <lg:p-5 lg:w-34 flex items-center`}>
          <USelect
            class={`selectTransparent`}
            size="small"
            value={this.globalConfigStore.DataListParams.timeInterval}
            options={this.rangeData}
            onUpdate:value={value => {
              this.globalConfigStore.DataListParams &&
                (this.globalConfigStore.DataListParams.timeInterval = value)
              updateTimeRealy()
            }}
          ></USelect>
        </div>
        <CustomizeFilter
          class="<lg:flex-1"
          v-slots={{
            default: (isVisible: boolean) => (
              <div class={`${footerCellClass} '<lg:flex-1'`}>
                <nuxt-icon
                  name="outlined/custom"
                  class={`${footerCellIconClass} ${isVisible ? 'text-primary' : ''}`}
                />
                Customize
                {this.customeConditions ? (
                  <span class="rounded-full bg-color3 text-xs text-center ml-1 min-w-3 px-[2px] text-bg2 leading-3 inline-block">
                    {this.customeConditions}
                  </span>
                ) : null}
              </div>
            )
          }}
        />

        {/* {this.LardgeScreen && (
          <div class={footerCellClass}>
            <ExportOutlined class={footerCellIconClass} />
            Export
          </div>
        )} */}
      </div>
    ) : null
  }
})
