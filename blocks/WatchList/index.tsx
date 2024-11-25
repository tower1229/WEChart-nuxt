import Empty from './components/Empty'
import ListBar from './components/ListBar'
import ListEdit from './components/ListEdit'
import Loading from '@/components/Loading'
import SyncLink from '@/components/SyncLink'
import {
  default as TradingDataList,
  getSortControlValueBySortType
} from '@/components/TradingDataList'
import { TradingDataItem } from '@/types'
import { services } from '@/services'
import type { ApiDocuments } from '@/services/a2s.namespace'
import { useSocketStore } from '@/stores'
import { updatePairListWithSocketData } from '@/utils/trading'

export type watchListItem = {
  id?: number
  index: number
  title: string
  list?: {
    pairId: string
  }[]
  updateTime?: number
}

export const FunctionKey = 'watchlist-data'

export default defineComponent({
  name: 'WatchList',
  setup(props, ctx) {
    const globalConfigStore = useGlobalConfigStore()
    const CustomData = useCustomDataSync(FunctionKey)
    const SocketStore = useSocketStore()
    const defaultPageSize = useDefaultPageSize()
    const isExpand = computed(() => globalConfigStore.value.currentExpand === 'right')
    const Pair = usePair()
    const loading = ref(false)
    const watchTable: Ref<watchListItem[] | undefined> = CustomData.list
    const instance = getCurrentInstance()
    const LardgeScreen = useLardgeScreen()
    watch(
      () => watchTable.value,
      list => {
        if (Array.isArray(list) && !list.length) {
          CustomData.add({
            title: 'Mainlist',
            index: 0,
            list: []
          })
        }
      },
      {
        immediate: true
      }
    )

    const currentListIndex = ref<number>(0)

    const watchItems = computed(() => {
      return watchTable.value
        ? watchTable.value[currentListIndex.value]?.list?.filter(e => !!e.pairId)
        : []
    })

    const editListMode = ref(false)

    const pairDataList = ref<TradingDataItem[]>([])

    const fetchPairData = async function () {
      if (!watchItems.value || !watchItems.value.length) {
        pairDataList.value = []
      } else {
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
          ]
        }
        loading.value = true
        const { error, data } = await services['Pair@get-pair-list']({
          pairIds: watchItems.value?.map(e => e.pairId),
          ...finnalParams,
          size: 999
        })
        loading.value = false
        if (!error) {
          pairDataList.value = Array.isArray(data.list)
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
                    pairReportIM: item.pairReportIM,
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
        }
      }
    }

    // init
    watch(
      () => watchItems.value,
      () => {
        setTimeout(fetchPairData, 10)
      },
      {
        immediate: true
      }
    )

    watch(() => globalConfigStore.value.DataListParams, fetchPairData, {
      deep: true
    })

    if (process.client) {
      watch(
        () => pairDataList.value,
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
                  pairDataList.value = updatePairListWithSocketData(
                    pairDataList.value,
                    msg.data.value,
                    globalConfigStore.value.DataListParams?.timeInterval
                  )
                  // console.log('watchlist get trade-pair', msg.data.value, pairDataList.value)
                },
                'watchlist'
              )
              SocketStore.subscribe(
                'pair-price',
                newPairs.map(item => item.pairId),
                msg => {
                  pairDataList.value = updatePairListWithSocketData(
                    pairDataList.value,
                    msg.data.value,
                    globalConfigStore.value.DataListParams?.timeInterval
                  )
                  instance?.proxy?.$forceUpdate()
                  // console.log('watchlist update pair-price', msg.data.value, pairDataList.value)
                },
                'watchlist'
              )
            }
            const oldPairs = (prevList || []).filter(
              oldItem => newList.map(e => e.pairId).indexOf(oldItem.pairId) === -1
            )
            if (oldPairs.length) {
              SocketStore.unsubscribe(
                'trade-pair',
                oldPairs.map(item => item.pairId),
                'watchlist'
              )
              SocketStore.unsubscribe(
                'pair-price',
                oldPairs.map(item => item.pairId),
                'watchlist'
              )
            }

            // console.warn('watchlist: ', newPairs, oldPairs)
          })
        },
        {
          immediate: true
        }
      )
    }

    const handleRowClick = Pair.routeToDetail

    const toggleEditMode = () => (editListMode.value = !editListMode.value)

    const tableRef = ref()
    const handleTableArr = (direct: 'left' | 'right') => {
      switch (direct) {
        case 'left':
          tableRef.value.scrollLeft(-300)
          break
        case 'right':
          tableRef.value.scrollLeft(300)
          break
      }
    }
    // handle sort
    const loopSwitchSortValue = (finnalSortBy: string) => {
      console.log('loopSwitchSortValue', finnalSortBy)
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

    ctx.expose({
      toggleEditMode,
      editListMode
    })

    return {
      isExpand,
      globalConfigStore,
      editListMode,
      currentListIndex,
      watchTable,
      watchItems,
      loading,
      pairDataList,
      handleRowClick,
      CustomData,
      toggleEditMode,
      tableRef,
      handleTableArr,
      loopSwitchSortValue,
      LardgeScreen
    }
  },
  render() {
    const arrClass =
      'bg-color-body cursor-pointer flex text-center top-0 h-[35px] <lg:h-[30px] w-4 items-center absolute z-9 text-color3 hover:bg-primary-bg hover:text-primary'

    return (
      <div class="relative lg:flex lg:flex-col lg:h-full">
        {/* loading */}
        {(this.CustomData.loading.value || this.loading) && <Loading />}

        {/* list */}

        {this.editListMode ? (
          <ListEdit
            list={this.watchTable}
            onCreate={item => this.CustomData.add(item)}
            onEdit={item => this.CustomData.update(item)}
            onDelete={item => this.CustomData.remove(item)}
            onSort={data => this.CustomData.sortItms(data)}
            onCancel={() => (this.editListMode = false)}
          />
        ) : (
          <>
            <ListBar
              current={this.currentListIndex}
              list={this.watchTable}
              onIndexChange={value => (this.currentListIndex = value)}
              onCreate={item => this.CustomData.add(item)}
              onToggleEditMode={this.toggleEditMode}
            />
            {this.pairDataList.length ? (
              <div class="flex flex-col flex-1 relative">
                {/* arr */}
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
                  mode="watchlist"
                  class="flex-1"
                  isStretch={
                    this.LardgeScreen ? this.globalConfigStore.currentExpand === 'left' : true
                  }
                  dataList={this.pairDataList}
                  tableProps={
                    this.LardgeScreen
                      ? {}
                      : {
                          flexHeight: false
                        }
                  }
                  onSortSwitch={this.loopSwitchSortValue}
                  onRowClick={row => {
                    this.handleRowClick(row)
                  }}
                />
              </div>
            ) : (
              <Empty class="flex-1" />
            )}
            {this.globalConfigStore.currentExpand !== 'center' && <SyncLink />}
          </>
        )}
      </div>
    )
  }
})
