import { useMouse, useEventBus, useStorage } from '@vueuse/core'
import DetailHeader from './DetailHeader'
import TradingView from './components/TradingView'
import TransactionsBlock from './components/TransactionsBlock'
import Loading from '@/components/Loading'
import { Resolution } from '@/utils/trading'
import { useSocketStore } from '@/stores'

export default defineComponent({
  name: 'DataDetail',
  setup() {
    const pairDetail = usePairDetail()
    const globalConfigStore = useGlobalConfigStore()
    const bus = useEventBus<string>('tradingView')
    const route = useRoute()
    const tradingViewReady = ref(false)
    const timer = ref()

    const { x, y } = useMouse()
    const tradingViewHeight = ref(360)
    const targetMouseCache = ref({
      x: 0,
      y: 0
    })
    const targetActive = ref(false)
    const targetEventProp = {
      onMousedown: (e: any) => {
        if (e.target.classList.contains('resize-handler')) {
          targetMouseCache.value = {
            x: x.value,
            y: y.value
          }
          targetActive.value = true
        }
      },
      onMouseup: (e: any) => {
        targetMouseCache.value = {
          x: 0,
          y: 0
        }
        targetActive.value = false
      },
      onMouseleave: (e: any) => {
        targetMouseCache.value = {
          x: 0,
          y: 0
        }
        targetActive.value = false
      },
      onMousemove: () => {
        if (targetMouseCache.value.y) {
          // Security Range: 10~90% window.innerHeight
          if (tradingViewHeight.value > window.innerHeight * 0.9) {
            tradingViewHeight.value = Math.floor(window.innerHeight * 0.9)
          } else if (tradingViewHeight.value < window.innerHeight * 0.2) {
            tradingViewHeight.value = Math.ceil(window.innerHeight * 0.2)
          } else {
            tradingViewHeight.value += y.value - targetMouseCache.value.y
            targetMouseCache.value = {
              x: x.value,
              y: y.value
            }
          }
        }
      }
    }

    // reload tradingview dom
    watch(
      [() => globalConfigStore.value.currentExpand, () => pairDetail.value?.id],
      () => {
        timer.value && clearTimeout(timer.value)
        tradingViewReady.value = false

        if (globalConfigStore.value.currentExpand === 'center' && pairDetail.value?.id) {
          timer.value = setTimeout(() => {
            tradingViewReady.value = true
          }, 0)
        }
      },
      {
        immediate: true
      }
    )

    if (process.client) {
      setTimeout(() => {
        tradingViewHeight.value = Math.floor(window.innerHeight * 0.5)
      }, 0)
    }

    const tabValue = ref('Transactions')

    const tradingViewReloadFlag = ref(false)
    watch(
      () => globalConfigStore.value.theme,
      () => {
        tradingViewReloadFlag.value = true
        setTimeout(() => (tradingViewReloadFlag.value = false), 100)
      }
    )

    bus.on((evt: string) => {
      if (evt === 'reSubscribe') {
        console.log('get socket reSubscribe, tradingView will reload')
        tradingViewReloadFlag.value = true
        setTimeout(() => (tradingViewReloadFlag.value = false), 100)
      }
    })

    const intervalSet = useStorage('intervalSet', '')

    const updateIntervalSet = (interval: keyof typeof Resolution) => {
      intervalSet.value = interval
    }

    if (process.client) {
      const SocketStore = useSocketStore()
      watch(
        () => pairDetail.value,
        (newValue, oldValue) => {
          if (newValue && newValue.id !== oldValue?.id) {
            SocketStore.init()?.then(socket => {
              // socket
              SocketStore.subscribe(
                'trade-pair',
                [newValue.id],
                msg => {
                  const socketData = msg.data.value
                  if (pairDetail.value && socketData.pairId === pairDetail.value.id) {
                    // console.log('detail get trade-pair', socketData)
                    pairDetail.value.pairReportIM = {
                      ...socketData,
                      priceW0: pairDetail.value.pairReportIM?.priceW0,
                      priceW0USD: pairDetail.value.pairReportIM?.priceW0USD,
                      priceW1: pairDetail.value.pairReportIM?.priceW1,
                      priceW1USD: pairDetail.value.pairReportIM?.priceW1USD
                    }
                  }
                },
                'pair-detail'
              )

              SocketStore.subscribe(
                'pair-price',
                [newValue.id],
                msg => {
                  const socketData = msg.data.value
                  if (pairDetail.value && socketData.pairId === pairDetail.value.id) {
                    console.warn('detail update pair-price', socketData)
                    let priceW0 = socketData.token0Price
                    let priceW0USD = socketData.token0PriceUSD
                    let priceW1 = socketData.token1Price
                    let priceW1USD = socketData.token1PriceUSD

                    if (newValue.isReverse) {
                      priceW0 = socketData.token1Price
                      priceW0USD = socketData.token1PriceUSD
                      priceW1 = socketData.token0Price
                      priceW1USD = socketData.token0PriceUSD
                    }
                    pairDetail.value.pairReportIM = {
                      ...pairDetail.value.pairReportIM,
                      priceW0,
                      priceW0USD,
                      priceW1,
                      priceW1USD
                    }
                  }
                },
                'pair-detail'
              )
            })
            if (oldValue) {
              SocketStore.unsubscribe('trade-pair', [oldValue.id], 'pair-detail')
              SocketStore.unsubscribe('pair-price', [oldValue.id], 'pair-detail')
            }
          }
        },
        {
          immediate: true
        }
      )
    }

    return {
      tradingViewHeight,
      targetActive,
      globalConfigStore,
      tradingViewReady,
      targetEventProp,
      tabValue,
      tradingViewReloadFlag,
      intervalSet,
      updateIntervalSet,
      pairDetail,
      route
    }
  },
  render() {
    return (
      <div class={`flex flex-col border-l-1 border-color-border`} {...this.targetEventProp}>
        {this.route.query.embed !== '1' && <DetailHeader />}
        <div
          class="relative"
          style={{
            height:
              this.route.query.embed !== '1' || this.route.query.trade === '1'
                ? this.tradingViewHeight + 'px'
                : '100%'
          }}
        >
          {this.tradingViewReady && !this.tradingViewReloadFlag ? (
            <TradingView
              style={{ height: '100%' }}
              displayName={`${[this.pairDetail?.tokenW0Info, this.pairDetail?.tokenW1Info]
                .map(e => (e?.symbol || '--').toLocaleUpperCase())
                .join('/')}`}
              currentPairId={this.pairDetail?.id}
              priceScale={(this.pairDetail?.pairReportIM?.priceW0USD || 0) > 1 ? 4 : 8}
              intervalSet={this.intervalSet}
              onIntervalChange={this.updateIntervalSet}
            />
          ) : (
            <Loading />
          )}
        </div>
        {this.route.query.embed !== '1' || this.route.query.trade === '1' ? (
          <div class="border-color-border border-t-1 flex-1 overflow-hidden relative">
            {/* resize handler */}
            <div
              class={`h-2 w-full top-0 z-50 absolute hover:bg-bg3 resize-handler ${
                this.targetActive ? '!bg-primary-bg' : ''
              }`}
              style={{ cursor: 'n-resize' }}
            ></div>
            <TransactionsBlock />
          </div>
        ) : null}
      </div>
    )
  }
})
