import { useDateFormat } from '@vueuse/core'
import DateRangeFilterPopover from './DateRangeFilterPopover'
import NumberRangeFilterPopover from './NumberRangeFilterPopover'
import TransactionsBlockSkeleton from './TransactionsBlockSkeleton'
import TrendTypeFilterPopover from './TrendTypeFilterPopover'

import { services } from '@/services'
import type { ApiDocuments } from '@/services/a2s.namespace'
import { useSocketStore } from '@/stores'
import { UTable } from '@/uComponents'
import { formatCurrencyWithClearZero, formatUnits, parseUnits } from '@/utils/number'

type TransactionsDataType = {
  date: number
  type: string
  usd: number
  price: number
  token0: number
  token1: number
  maker: string
  txn: string
}

const FilterComponentMap: {
  [key: string]: Component
} = {
  date: DateRangeFilterPopover,
  type: TrendTypeFilterPopover,
  usd: NumberRangeFilterPopover,
  price: NumberRangeFilterPopover,
  token0: NumberRangeFilterPopover,
  token1: NumberRangeFilterPopover
}

export default defineComponent({
  name: 'TransactionsBlock',
  setup(props, ctx) {
    const Pair = usePair()
    const pairDetail = usePairDetail()
    const SocketStore = useSocketStore()
    const NetworkHook = useNetwork()
    const LardgeScreen = useLardgeScreen()
    const route = useRoute()

    const filterData = ref<Record<string, any>>({
      blockTime: {
        from: 0,
        to: 0
      },
      type: '',
      amount0USD: {
        from: 0,
        to: 0
      },
      price: {
        from: 0,
        to: 0
      },
      amount0: {
        from: 0,
        to: 0
      },
      amount1: {
        from: 0,
        to: 0
      }
    })

    const filterParams = computed(() => {
      const getReverseLabel = (key: string) => {
        let result = key
        switch (key) {
          case 'amount0':
            result = pairDetail.value.isReverse ? 'amount1' : 'amount0'
            break
          case 'amount1':
            result = pairDetail.value.isReverse ? 'amount0' : 'amount1'
            break
        }
        return result
      }

      const getTokenDecimals = (key: 'amount0' | 'amount1') => {
        if (key === 'amount0') {
          return pairDetail.value?.isReverse
            ? pairDetail.value?.tokenW1Info.decimals
            : pairDetail.value?.tokenW0Info.decimals
        }
        if (key === 'amount1') {
          return pairDetail.value?.isReverse
            ? pairDetail.value?.tokenW0Info.decimals
            : pairDetail.value?.tokenW1Info.decimals
        }
      }

      const ranges = Object.keys(filterData.value)
        .filter(key => {
          const item = filterData.value[key]
          return typeof item === 'object' && (item.from > 0 || item.to > 0)
        })
        .map(key => {
          const item = filterData.value[key]
          const finnalKey =
            key === 'price'
              ? pairDetail.value?.isReverse
                ? 'token1PriceUSD'
                : 'token0PriceUSD'
              : getReverseLabel(key)

          const finnalMin = ['amount0', 'amount1'].includes(finnalKey)
            ? Number(
                parseUnits(String(item.from), getTokenDecimals(finnalKey as 'amount0' | 'amount1'))
              )
            : item.from

          const finnalMax = ['amount0', 'amount1'].includes(finnalKey)
            ? Number(
                parseUnits(String(item.to), getTokenDecimals(finnalKey as 'amount0' | 'amount1'))
              )
            : item.to

          return {
            key: finnalKey,
            min: finnalMin,
            max: finnalMax
          }
        })

      return {
        transactionType: !filterData.value.type
          ? undefined
          : filterData.value.type === 'Buy'
          ? pairDetail.value?.isReverse
            ? 1
            : 2
          : pairDetail.value?.isReverse
          ? 2
          : 1,
        ranges
      }
    })

    const validFilterParams = (item: any) => {
      console.log('get socket data: ', item)
      // type
      if (filterParams.value.transactionType) {
        if (
          !(filterParams.value.transactionType === 1 && item.type && pairDetail.value?.isReverse)
        ) {
          console.log('validFilterParams-1', filterParams.value, item, pairDetail.value?.isReverse)
          return false
        } else if (!(!item.type && pairDetail.value?.isReverse)) {
          console.log('validFilterParams-2', filterParams.value, item, pairDetail.value?.isReverse)
          return false
        }
      }
      // data
      if (filterData.value.blockTime.to || filterData.value.blockTime.from) {
        if (
          item.date / 1000 < filterData.value.blockTime.from ||
          item.date / 1000 > filterData.value.blockTime.to
        ) {
          console.log('validFilterParams-3', filterParams.value, item, pairDetail.value?.isReverse)
          return false
        }
      }
      // price
      if (filterData.value.price.to || filterData.value.price.from) {
        if (
          Number(item.price) < filterData.value.price.from ||
          Number(item.price) > filterData.value.price.to
        ) {
          console.log('validFilterParams-4', filterParams.value, item, pairDetail.value?.isReverse)
          return false
        }
      }
      // token0
      if (filterData.value.amount0.to || filterData.value.amount0.from) {
        if (
          Number(item.token0) < filterData.value.amount0.from ||
          Number(item.token0) > filterData.value.amount0.to
        ) {
          console.log('validFilterParams-5', filterParams.value, item, pairDetail.value?.isReverse)
          return false
        }
      }
      // token1
      if (filterData.value.amount1.to || filterData.value.amount1.from) {
        if (
          Number(item.token1) < filterData.value.amount1.from ||
          Number(item.token1) > filterData.value.amount1.to
        ) {
          console.log('validFilterParams-6', filterParams.value, item, pairDetail.value?.isReverse)
          return false
        }
      }

      return true
    }

    const customRenderSortTitle = (
      sortTitle: string,
      filterName: string,
      filterProps?: { [key: string]: any } | null,
      align?: 'left' | 'center' | 'right'
    ) => {
      const flexAlignClass = {
        left: 'start',
        center: 'justify-center',
        right: 'justify-end'
      }[align || 'right']

      const content = (hasValue?: boolean) => (
        <div
          class={`cursor-pointer flex h-5 -mx-[2px] ${flexAlignClass} items-center hover:text-color2`}
          title={sortTitle}
        >
          <div class="truncate">{sortTitle}</div>
          <nuxt-icon
            name="outlined/filter"
            class={`h-3 ml-[2px] w-3 ${hasValue ? 'text-primary' : ''}`}
          />
        </div>
      )

      return FilterComponentMap[filterName]
        ? h(FilterComponentMap[filterName], filterProps || null, {
            default: content
          })
        : content()
    }

    const columns = computed<any[]>(() => {
      return pairDetail.value
        ? [
            {
              title: customRenderSortTitle(
                'Date',
                'date',
                {
                  values: filterData.value.blockTime,
                  onChange: (value: any) => (filterData.value.blockTime = value)
                },
                'left'
              ),
              key: 'date',
              width: LardgeScreen.value ? 128 : 156,
              fixed: LardgeScreen.value ? false : 'left',
              render: (data: TransactionsDataType, index: number) => {
                return (
                  <span>
                    {useDateFormat(data.date, 'MMM DD hh:mm:ss A', { locales: 'en-US' }).value}
                  </span>
                )
              }
            },
            {
              title: customRenderSortTitle(
                'Type',
                'type',
                {
                  value: filterData.value.type,
                  onChange: (value: string) => (filterData.value.type = value)
                },
                'center'
              ),
              key: 'type',
              align: 'center',
              width: LardgeScreen.value ? 52 : 82,
              render: (data: TransactionsDataType, index: number) => {
                return (
                  <span class={data.type ? 'text-color-up' : 'text-color-down'}>
                    {data.type ? 'Buy' : 'Sell'}
                  </span>
                )
              }
            },
            {
              title: customRenderSortTitle('USD', 'usd', {
                inputProps: {
                  prefix: '$'
                },
                values: filterData.value.amount0USD,
                onChange: (value: any) => (filterData.value.amount0USD = value)
              }),
              key: 'usd',
              align: 'right',
              render: (data: TransactionsDataType, index: number) => {
                return (
                  <span class={data.type ? 'text-color-up' : 'text-color-down'}>
                    <span>$</span>
                    {data.usd}
                  </span>
                )
              }
            },
            {
              title: customRenderSortTitle('Price', 'price', {
                inputProps: {
                  prefix: '$'
                },
                values: filterData.value.price,
                onChange: (value: any) => (filterData.value.price = value)
              }),
              key: 'price',
              align: 'right',
              render: (data: TransactionsDataType, index: number) => {
                return (
                  <span class={data.type ? 'text-color-up' : 'text-color-down'}>
                    <span>$</span>
                    {data['price']}
                  </span>
                )
              }
            },
            {
              title: customRenderSortTitle(pairDetail.value?.tokenW0Info.symbol, 'token0', {
                inputProps: {
                  suffix: pairDetail.value?.tokenW0Info.symbol
                },
                values: filterData.value.amount0,
                onChange: (value: any) => (filterData.value.amount0 = value)
              }),
              key: 'token0',
              align: 'right',
              render: (data: TransactionsDataType, index: number) => {
                return (
                  <span class={data.type ? 'text-color-up' : 'text-color-down'}>
                    {data['token0']}
                  </span>
                )
              }
            },
            {
              title: customRenderSortTitle(pairDetail.value?.tokenW1Info.symbol, 'token1', {
                inputProps: {
                  suffix: pairDetail.value?.tokenW1Info.symbol
                },
                values: filterData.value.amount1,
                onChange: (value: any) => (filterData.value.amount1 = value)
              }),
              key: 'token1',
              align: 'right',
              render: (data: TransactionsDataType, index: number) => {
                return (
                  <span class={data.type ? 'text-color-up' : 'text-color-down'}>
                    {data['token1']}
                  </span>
                )
              }
            },
            {
              title: <span class="pr-2">Maker</span>,
              key: 'maker',
              align: 'right',
              render: (data: TransactionsDataType, index: number) => {
                return (
                  <>
                    <span
                      class={`cursor-pointer hover:underline ${
                        data.type ? 'text-color-up' : 'text-color-down'
                      }`}
                      title="Maker"
                      onClick={() => {
                        clientOpen(
                          NetworkHook.getNetByChainId(
                            pairDetail.value.chainId
                          ).value?.explorer?.replace(/\/$/, '') +
                            '/address/' +
                            data.maker
                        )
                      }}
                    >
                      {data.maker.slice(data.maker.length - 6)}
                    </span>
                    <span class="border-color-border border-l-1 border-r-1 h-2.5 mx-1 -mt-0.5 w-0 inline-block align-middle"></span>
                    <span
                      class={`cursor-pointer hover:underline pr-2 ${
                        data.type ? 'text-color-up' : 'text-color-down'
                      }`}
                      title="Txn"
                      onClick={() => {
                        clientOpen(
                          NetworkHook.getNetByChainId(
                            pairDetail.value.chainId
                          ).value?.explorer?.replace(/\/$/, '') +
                            '/tx/' +
                            data.txn
                        )
                      }}
                    >
                      {data.txn.slice(data.txn.length - 6)}
                    </span>
                  </>
                )
              }
            }
          ]
        : []
    })

    const dataList = ref<any[]>([])
    const queryParam = usePairTransactionParams()
    // return true=Buy || false=Sell
    const transactionBuyOrSell = (item: ApiDocuments.proto_PairTransactionResponse) => {
      const amountW1In = pairDetail.value?.isReverse ? item.amount0In : item.amount1In
      return !!(amountW1In && amountW1In > 0)
    }

    const formatDataItem = (item: ApiDocuments.proto_PairTransactionResponse) => {
      const tokenW0 = pairDetail.value?.isReverse
        ? {
            out: item.amount1Out,
            in: item.amount1In
          }
        : {
            out: item.amount0Out,
            in: item.amount0In
          }

      const tokenW1 = pairDetail.value?.isReverse
        ? {
            out: item.amount0Out,
            in: item.amount0In
          }
        : {
            out: item.amount1Out,
            in: item.amount1In
          }

      return {
        date: item.blockTime ? item.blockTime * 1000 : 0,
        type: transactionBuyOrSell(item),
        usd: formatCurrencyWithClearZero(
          transactionBuyOrSell(item) ? item.amountInUSD : item.amountOutUSD,
          8
        ),
        price: formatCurrencyWithClearZero(
          pairDetail.value?.isReverse ? item.token1PriceUSD : item.token0PriceUSD
        ),
        token0: formatCurrencyWithClearZero(
          formatUnits(
            (transactionBuyOrSell(item) ? tokenW0.out : tokenW0.in) || 0,
            pairDetail.value?.tokenW0Info?.decimals
          ),
          8
        ),
        token1: formatCurrencyWithClearZero(
          formatUnits(
            (transactionBuyOrSell(item) ? tokenW1.in : tokenW1.out) || 0,
            pairDetail.value?.tokenW1Info?.decimals
          ),
          8
        ),
        maker: item.from,
        txn: item.transactionHash
      }
    }

    const sourceDataList = usePairTransactions()

    watch(
      () => sourceDataList.value,
      () => {
        if (sourceDataList.value) {
          if (queryParam.value.page === 1) {
            dataList.value = []
          }
          if (sourceDataList.value.length) {
            dataList.value = dataList.value.concat(
              sourceDataList.value.map((item: ApiDocuments.proto_PairTransactionResponse) => {
                return formatDataItem(item)
              }) || []
            )
          }
        }
      },
      {
        deep: true,
        immediate: true
      }
    )

    // filter data
    watch(
      () => filterParams.value,
      () => {
        console.log('filterParams=', filterParams.value)
        Pair.fetchTransactionData(true, filterParams.value)
      }
    )

    if (process.client) {
      watch(
        () => pairDetail.value,
        () => {
          console.log(`transaction watch pair-tx`, pairDetail.value)
          if (pairDetail.value) {
            // 注册 socket 监听
            SocketStore.init()?.then(socket => {
              console.log(`transaction SocketStore ready`, socket)
              SocketStore.unsubscribe('pair-tx')

              SocketStore.subscribe('pair-tx', [pairDetail.value.id], msg => {
                const socketData = msg.data.value
                if (socketData.pairId === pairDetail.value.id) {
                  console.log('transaction get pair-tx', socketData)
                  const item = formatDataItem(socketData)
                  if (validFilterParams(item)) {
                    dataList.value.unshift(formatDataItem(socketData))
                    queryParam.value.offset++
                  }
                }
              })
            })
          }
        },
        {
          immediate: true
        }
      )
    }

    onBeforeUnmount(() => {
      // 卸载 socket 监听
      SocketStore.init()?.then(socket => {
        SocketStore.unsubscribe('pair-tx')
      })
    })

    const noMoreData = computed(
      () => !(queryParam.value.page * queryParam.value.size < (queryParam.value.totalPage || 0))
    )

    const handleScroll = (evt: any) => {
      if (LardgeScreen.value) {
        if (noMoreData.value) {
          console.warn('noMoreData')
          return
        }
        const selfRact = evt.target.getBoundingClientRect()
        const childRact = evt.target.children[0] && evt.target.children[0].getBoundingClientRect()
        if (childRact && childRact.height - selfRact.height - evt.target.scrollTop < 100) {
          // is bottom
          if (!queryParam.value.loading) {
            queryParam.value.page++
            Pair.fetchTransactionData(false, filterParams.value)
          }
        }
      }
    }

    const flexHeight = ref(route.query.embed === '1' && route.query.info !== '1' ? false : true)
    if (process.client) {
      flexHeight.value = LardgeScreen.value
    }

    console.log('transactions flexHeight=', flexHeight.value)

    return {
      columns,
      dataList,
      queryParam,
      filterData,
      handleScroll,
      LardgeScreen,
      pairDetail,
      flexHeight
    }
  },
  render() {
    return this.pairDetail ? (
      <UTable
        class="lg:h-full lg:transparentTable"
        // row-props={{
        //   style: 'background-color: var(--n-merged-td-color-hover)'
        // }}
        columns={this.columns}
        data={this.dataList}
        flexHeight={this.flexHeight}
        size="small"
        loading={this.queryParam.loading}
        bordered={false}
        scroll-x={800}
        on-scroll={this.handleScroll}
      />
    ) : null
    // <div class={`lg:h-full relative `}>
    //   {this.queryParam.loading && this.queryParam.page === 1 ? (
    //     <TransactionsBlockSkeleton />
    //   ) : this.pairDetail ? (
    //     <UTable
    //       class="lg:h-full lg:transparentTable"
    //       // row-props={{
    //       //   style: 'background-color: var(--n-merged-td-color-hover)'
    //       // }}
    //       columns={this.columns}
    //       data={this.dataList}
    //       flexHeight={this.LardgeScreen}
    //       size="small"
    //       loading={this.queryParam.loading}
    //       bordered={false}
    //       scroll-x={800}
    //       on-scroll={this.LardgeScreen ? this.handleScroll : null}
    //     />
    //   ) : null}
    // </div>
  }
})
