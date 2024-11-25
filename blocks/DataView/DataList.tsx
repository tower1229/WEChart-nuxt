import { UPagination } from '@/uComponents'
import {
  default as TradingDataList,
  getSortControlValueBySortType
} from '@/components/TradingDataList'
import { services } from '@/services'
import type { ApiDocuments } from '@/services/a2s.namespace'
import { useSocketStore } from '@/stores'
import { updatePairListWithSocketData } from '@/utils/trading'

export default defineComponent({
  name: 'DataList',
  setup() {
    const globalConfigStore = useGlobalConfigStore()
    const Pair = usePair()
    const SocketStore = useSocketStore()
    const currentPairMarking = useCurrentPairMarking()
    const loopSwitchSortValue = (finnalSortBy: string) => {
      if (globalConfigStore.value.DataListParams) {
        const valueArray = ['down', 'up', null]
        const currentValue = valueArray.indexOf(
          getSortControlValueBySortType(
            globalConfigStore.value.DataListParams.sortBy === finnalSortBy
              ? globalConfigStore.value.DataListParams.sortType
              : undefined
          )
        )
        if (currentValue !== -1) {
          const nextIndex =
            currentValue + 1 >= valueArray.length
              ? currentValue + 1 - valueArray.length
              : currentValue + 1
          globalConfigStore.value.DataListParams.sortBy = nextIndex === 2 ? undefined : finnalSortBy
          globalConfigStore.value.DataListParams.sortType = [-1, 1, undefined][nextIndex]
        }
      }
    }

    const dataList = useMainList()
    const loading = ref(false)
    const totalCount = useMainListTotal()

    let controller: any = null
    const fetchData = async function () {
      if (loading.value) {
        if (controller) {
          controller.abort()
        }
      }
      controller = new AbortController()
      loading.value = true
      // pair list params
      const finnalParams = {
        ...globalConfigStore.value.DataListParams,
        size:
          globalConfigStore.value.DataListParams?.size || globalConfigStore.value.defaultPageSize,
        ranks: [
          ...(globalConfigStore.value.DataListParams?.sortBy &&
          globalConfigStore.value.DataListParams.sortType
            ? [
                {
                  rankBy: globalConfigStore.value.DataListParams.sortBy,
                  rankType: globalConfigStore.value.DataListParams.sortType
                }
              ]
            : []),
          {
            rankBy: globalConfigStore.value.DataListParams?.rankBy,
            rankType: globalConfigStore.value.DataListParams?.rankType
          }
        ],
        isRanking:
          globalConfigStore.value.DataListParams.channelType === 6 &&
          !globalConfigStore.value.DataListParams.chains?.length &&
          !globalConfigStore.value.DataListParams.dexs?.length
      }
      const { error, data, message } = await services['Pair@get-pair-list']({
        ...finnalParams,
        signal: controller.signal
      })
      controller = null

      if (error) {
        console.log('DataList fetchData() error:', message)
      } else {
        console.log('DataList fetchData() with: ', JSON.stringify(finnalParams))
        console.log('DataList fetchData() got: ', JSON.stringify(data).slice(0, 100))
      }

      if (!error) {
        dataList.value = Array.isArray(data.list)
          ? updatePairListWithSocketData(
              data.list.map((item: ApiDocuments.proto_PairBasicResponse, index: number) => {
                const dexSort: any[] = [item.token0, item.token1]

                const pairs = [item.tokenW0 || '', item.tokenW1 || ''].map(
                  (contractAddress: string) => {
                    const targetIndex = dexSort.findIndex(
                      item => item.contractAddress === contractAddress
                    )
                    return targetIndex !== -1 ? dexSort[targetIndex] : {}
                  }
                )

                return {
                  pairAddress: item.pairAddress,
                  pairReportIM: { pairId: item.id, ...item.pairReportIM },
                  price: item.pairReportIM?.priceW0USD,
                  dex: item.dex,
                  network: item.network,
                  pairId: item.id || '',
                  index,
                  tokenW0Logo: item.tokenW0Logo,
                  isReverse: pairs[0].contractAddress !== dexSort[0].contractAddress,
                  tokenPair: pairs,
                  Liquidity: item.pairReportIM?.liquidity,
                  FDV: item.pairReportIM?.fdv,
                  MKTCap: item.pairReportIM?.mktCap,
                  createdAt: item.createdAt ? item.createdAt * 1000 : 0
                }
              }),
              undefined,
              globalConfigStore.value.DataListParams?.timeInterval,
              true
            )
          : []

        totalCount.value = data.total
        // cache
        if (globalConfigStore.value.DataListParams.channelType !== 7) {
          globalConfigStore.value.DataListCache = dataList.value
        }
      }
      // loading
      loading.value = false
    }

    if (process.client) {
      watch(
        () => dataList.value,
        (newList, prevList) => {
          // socket subscribe
          SocketStore.init()?.then(() => {
            const newPairs = newList.filter(
              newItem => (prevList || []).map(e => e.pairId).indexOf(newItem.pairId) === -1
            )
            if (newPairs.length) {
              SocketStore.subscribe(
                'trade-pair',
                newPairs.map(item => item.pairId),
                msg => {
                  // console.log('list get trade-pair', msg.data.value)
                  dataList.value = updatePairListWithSocketData(
                    dataList.value,
                    msg.data.value,
                    globalConfigStore.value.DataListParams?.timeInterval
                  )
                }
              )
              SocketStore.subscribe(
                'pair-price',
                newPairs.map(item => item.pairId),
                msg => {
                  // console.log('list get pair-price', msg.data.value)
                  dataList.value = updatePairListWithSocketData(
                    dataList.value,
                    msg.data.value,
                    globalConfigStore.value.DataListParams?.timeInterval
                  )
                }
              )
            }
            const oldPairs = (prevList || []).filter(
              oldItem => newList.map(e => e.pairId).indexOf(oldItem.pairId) === -1
            )
            if (oldPairs.length) {
              SocketStore.unsubscribe(
                'trade-pair',
                oldPairs.map(item => item.pairId)
              )
              SocketStore.unsubscribe(
                'pair-price',
                oldPairs.map(item => item.pairId)
              )
            }
          })
        },
        {
          immediate: true
        }
      )
    }

    // init && Pagination

    watch(
      () => globalConfigStore.value.DataListParams,
      () => {
        if (
          globalConfigStore.value.DataListParams &&
          globalConfigStore.value.DataListParams.channelType !== 7 &&
          globalConfigStore.value.DataListParams.channelType !== 9
        ) {
          if (
            !dataList.value.length &&
            (globalConfigStore.value.DataListCache || []).length &&
            currentPairMarking.value
          ) {
            console.warn('read listdata from cache')
            if (globalConfigStore.value.currentExpand !== 'center') {
              currentPairMarking.value = undefined
            }

            dataList.value = [...(globalConfigStore.value.DataListCache || [])]
          } else {
            fetchData()
          }
        }
      },
      {
        deep: true,
        immediate: true
      }
    )

    onBeforeUnmount(() => {
      SocketStore.unsubscribe('trade-pair', [])
    })

    const handleRowClick = Pair.routeToDetail

    const tableRef = ref()
    const handleTableArr = (direct: 'left' | 'right') => {
      if (tableRef.value) {
        switch (direct) {
          case 'left':
            tableRef.value.scrollLeft(-300)
            break
          case 'right':
            tableRef.value.scrollLeft(300)
            break
        }
      }
    }

    return {
      globalConfigStore,
      loading,
      totalCount,
      dataList,
      loopSwitchSortValue,
      handleRowClick,
      tableRef,
      handleTableArr
    }
  },
  render() {
    const arrClass =
      'bg-color-body cursor-pointer flex text-center top-0 h-[35px] <lg:hide w-4 items-center absolute z-9 text-color3 opacity-0 hover:bg-primary-bg hover:text-primary hover:opacity-100'

    return (
      <div class={`lg:flex lg:flex-col relative`}>
        {/* arrs */}
        {
          <>
            <div class={`${arrClass} left-0`} onClick={() => this.handleTableArr('left')}>
              <nuxt-icon name="filled/arr-left" class="flex-1 h-2" />
            </div>
            <div class={`${arrClass} right-0`} onClick={() => this.handleTableArr('right')}>
              <nuxt-icon name="filled/arr-right" class="flex-1 h-2" />
            </div>
          </>
        }
        <TradingDataList
          ref={ref => (this.tableRef = ref)}
          class="flex-1"
          loading={this.loading}
          isStretch={this.globalConfigStore.currentExpand === 'left'}
          dataList={this.dataList}
          onSortSwitch={this.loopSwitchSortValue}
          onRowClick={row => {
            this.handleRowClick(row)
          }}
        />
        {this.globalConfigStore.DataListParams &&
          !this.globalConfigStore.DataListParams.disablePaginate &&
          this.totalCount >
            (this.globalConfigStore.DataListParams.size ||
              this.globalConfigStore.defaultPageSize) && (
            <UPagination
              v-model:page={this.globalConfigStore.DataListParams.page}
              pageSizes={[
                this.globalConfigStore.DataListParams.size || this.globalConfigStore.defaultPageSize
              ]}
              itemCount={this.totalCount}
              pageSlot={7}
              style={{ margin: '10px auto', justifyContent: 'center' }}
            />
          )}
      </div>
    )
  }
})
