import { UTable } from '@/uComponents'
import { useWindowSize } from '@vueuse/core'

import ControlSlot from './ControlSlot'
import type { ControlSlotValueType } from './ControlSlot'
import AddToWatchList from '@/components/AddToWatchList'
import DynamicNumber from '@/components/DynamicNumber'
import Loading from '@/components/Loading'
import { default as Overlap, nodeItem } from '@/components/Overlap'
import { TradingDataItem } from '@/types'
import { formatBigNumber, formatCurrencyWithUnitAndClearZero } from '@/utils/number'
import { customTimeAgo } from '@/utils/timeago'
import { timeRangeToSocketMap } from '@/utils/trading'

const getFullSortByString = (sortLabel: string, timeInterval: string) => {
  return `pairReportIM.${timeRangeToSocketMap(timeInterval)}.${sortLabel}`
}

export const getSortControlValueBySortType = (sortType?: number) => {
  const currentValue = [-1, 1, undefined].indexOf(sortType)
  return ['down', 'up', null][currentValue === -1 ? 2 : currentValue] as ControlSlotValueType
}

export default defineComponent({
  name: 'TradingDataList',
  emits: ['sortSwitch', 'rowClick'],
  props: {
    dataList: {
      type: Array as PropType<TradingDataItem[]>
    },
    mode: {
      type: String as PropType<'datalist' | 'watchlist' | 'hotsearch'>,
      default: 'datalist'
    },
    isStretch: {
      type: Boolean,
      default: true
    },
    tableProps: {
      type: Object,
      default() {
        return {}
      }
    },
    loading: {
      type: Boolean
    }
  },
  setup(props, ctx) {
    const globalConfigStore = useGlobalConfigStore()
    const pageLoaded = ref(false)
    const pairDetail = usePairDetail()

    const customRenderSortTitle = (
      sortTitle: string,
      finnalSortBy: string | null,
      typeReverse?: boolean,
      options?: Record<string, any>
    ) => {
      const disableFilter = props.mode === 'hotsearch'

      const handleTriggerUp = () => {
        if (globalConfigStore.value.DataListParams) {
          globalConfigStore.value.DataListParams.sortBy = finnalSortBy || undefined
          globalConfigStore.value.DataListParams.sortType = 1
        }
      }

      const handleTriggerDown = () => {
        if (globalConfigStore.value.DataListParams) {
          globalConfigStore.value.DataListParams.sortBy = finnalSortBy || undefined
          globalConfigStore.value.DataListParams.sortType = -1
        }
      }
      return (
        <div class={`flex justify-end items-center ${options?.class || ''}`}>
          <div
            class="cursor-pointer select-none"
            onClick={() => !disableFilter && ctx.emit('sortSwitch', finnalSortBy)}
          >
            {sortTitle}
          </div>
          {globalConfigStore.value.DataListParams && !disableFilter && (
            <ControlSlot
              value={
                finnalSortBy === globalConfigStore.value.DataListParams.sortBy
                  ? getSortControlValueBySortType(globalConfigStore.value.DataListParams.sortType)
                  : null
              }
              onTriggerUp={() => {
                typeReverse ? handleTriggerDown() : handleTriggerUp()
              }}
              onTriggerDown={() => {
                typeReverse ? handleTriggerUp() : handleTriggerDown()
              }}
              onTriggerClear={() => {
                globalConfigStore.value.DataListParams.sortBy = undefined
                globalConfigStore.value.DataListParams.sortType = undefined
              }}
            />
          )}
        </div>
      )
    }

    const priceChangeRender = {
      '5m': (data: TradingDataItem) => {
        return (
          <DynamicNumber
            value={formatBigNumber((data['5m'] || 0) * 100)}
            symbol={data['5m'] || 0}
            suffix="%"
          />
        )
      },
      '1h': (data: TradingDataItem) => {
        return (
          <DynamicNumber
            value={formatBigNumber((data['1h'] || 0) * 100)}
            symbol={data['1h'] || 0}
            suffix="%"
          />
        )
      },
      '4h': (data: TradingDataItem) => {
        return (
          <DynamicNumber
            value={formatBigNumber((data['4h'] || 0) * 100)}
            symbol={data['4h'] || 0}
            suffix="%"
          />
        )
      },
      '6h': (data: TradingDataItem) => {
        return (
          <DynamicNumber
            value={formatBigNumber((data['6h'] || 0) * 100)}
            symbol={data['6h'] || 0}
            suffix="%"
          />
        )
      },
      '24h': (data: TradingDataItem) => {
        return (
          <DynamicNumber
            value={formatBigNumber((data['24h'] || 0) * 100)}
            symbol={data['24h'] || 0}
            suffix="%"
          />
        )
      }
    }

    const priceChangeColWidth = computed(() => (props.isStretch ? undefined : 88))

    const priceChangeCol = computed<
      Record<
        string,
        {
          title: JSX.Element
          key: string
          align: string
          width?: number
          render: (data: TradingDataItem, index: number) => JSX.Element
        }
      >
    >(() => {
      return {
        '5m': {
          title: customRenderSortTitle('5m', getFullSortByString('priceChange', '5m')),
          key: '5m',
          align: 'right',
          render: priceChangeRender['5m']
        },
        '1h': {
          title: customRenderSortTitle('1h', getFullSortByString('priceChange', '1h')),
          key: '1h',
          align: 'right',
          render: priceChangeRender['1h']
        },
        '4h': {
          title: customRenderSortTitle('4h', getFullSortByString('priceChange', '4h')),
          key: '4h',
          align: 'right',
          render: priceChangeRender['4h']
        },
        '6h': {
          title: customRenderSortTitle('6h', getFullSortByString('priceChange', '6h')),
          key: '6h',
          align: 'right',
          render: priceChangeRender['6h']
        },
        '24h': {
          title: customRenderSortTitle('24h', getFullSortByString('priceChange', '24h')),
          key: '24h',
          align: 'right',
          width: priceChangeColWidth.value,
          render: priceChangeRender['24h']
        }
      }
    })

    // DePIN const
    const DepinHook = useDepin()
    const DePINColWidth = computed(() =>
      props.mode === 'datalist' &&
      globalConfigStore.value.DataListParams.categories?.includes('DePIN')
        ? 900
        : 0
    )

    const columns = computed<any[]>(() => {
      const indexColumns: any[] = []
      const extendColumns: any[] = []
      const TokenColProp: { align: string; width: number } = {
        align: 'left',
        width: props.isStretch ? 160 : 72
      }

      const timeIntervalWithStrech = props.isStretch
        ? [
            priceChangeCol.value['5m'],
            priceChangeCol.value['1h'],
            priceChangeCol.value['4h'],
            priceChangeCol.value['6h'],
            priceChangeCol.value['24h']
          ]
        : [
            priceChangeCol.value['24h'],
            priceChangeCol.value['5m'],
            priceChangeCol.value['1h'],
            priceChangeCol.value['4h'],
            priceChangeCol.value['6h']
          ]

      switch (props.mode) {
        case 'watchlist':
          indexColumns.push({
            title: '#',
            key: 'index',
            align: 'right',
            width: 30,
            fixed: 'left',
            render: (data: TradingDataItem, index: number) => {
              return <div class="text-right text-color3 whitespace-nowrap">{index + 1}</div>
            }
          })
          break
        case 'hotsearch':
          TokenColProp.width = props.isStretch ? 160 : 120

          break
        default:
          // datalist
          // datalist show the Index Col
          indexColumns.push({
            title: <span class="pl-1">#</span>,
            key: 'index',
            align: 'left',
            width: props.isStretch ? 38 : 28,
            fixed: 'left',
            render: (data: TradingDataItem, index: number) => {
              return (
                <div class="flex text-color3 items-center justify-end">
                  {pageLoaded.value ? (
                    <AddToWatchList pairId={data.pairId} iconClass="h-4 w-4 -top-[1px] relative" />
                  ) : null}
                  {props.isStretch ? (
                    <div class="text-right w-4 whitespace-nowrap">{`${index + 1}`}</div>
                  ) : null}
                </div>
              )
            }
          })

          // dynamic Col with mainNav
          if (globalConfigStore.value.DataListParams) {
            switch (Number(globalConfigStore.value.DataListParams?.channelType)) {
              case 1:
                // Most Viewed
                extendColumns.push({
                  title: customRenderSortTitle(
                    'Views',
                    getFullSortByString(
                      'views',
                      globalConfigStore.value.DataListParams.timeInterval as string
                    )
                  ),
                  key: 'views',
                  align: 'right',
                  render: (data: TradingDataItem) => {
                    return (
                      <span class="text-color2">
                        {data.views ? formatBigNumber(data.views) : 0}
                      </span>
                    )
                  }
                })
                break
              case 2:
                // All Pairs
                break
              case 3:
                // New pairs
                extendColumns.push({
                  title: customRenderSortTitle('Age', 'createdAt', true),
                  key: 'createdAt',
                  align: 'right',
                  render: (data: TradingDataItem) => {
                    return (
                      <span class="text-color2">
                        {data.createdAt ? customTimeAgo(data.createdAt) : '--'}
                      </span>
                    )
                  }
                })
                break
              case 4:
                // Trends
                extendColumns.push({
                  title: 'Type',
                  key: 'type',
                  align: 'center',
                  width: 60,
                  render: (data: TradingDataItem) => {
                    return (
                      <span
                        class={`text-color2 ${data.TrendsUp ? 'text-color-up' : 'text-color-down'}`}
                      >
                        {data.TrendsUp ? 'Up' : 'Down'}
                      </span>
                    )
                  }
                })
                break
              case 5:
                // Gainers & Losers
                break
              case 6:
                // Ranking
                break
              default:
            }

            // insert DePIN Col
            if (globalConfigStore.value.DataListParams.categories?.includes('DePIN')) {
              extendColumns.push({
                title: 'MetricVerification',
                key: 'MetricVerification',
                align: 'center',
                width: 120,
                render: (data: TradingDataItem) => {
                  return (
                    <span>
                      {DepinHook.getDePINData(data.network?.chainId, data.pairAddress).value
                        ?.trusted_metric
                        ? 'yes'
                        : 'no'}
                    </span>
                  )
                }
              })
              extendColumns.push({
                title: 'Category',
                key: 'Category',
                align: 'center',
                render: (data: TradingDataItem) => {
                  return (
                    <span>
                      {(
                        DepinHook.getDePINData(data.network?.chainId, data.pairAddress).value
                          ?.categories || []
                      ).join('/') || '-.-'}
                    </span>
                  )
                }
              })
              extendColumns.push({
                title: 'Sub Category',
                key: 'Sub-Category',
                align: 'center',
                render: (data: TradingDataItem) => {
                  // sub_categories
                  return (
                    <span>
                      {(
                        DepinHook.getDePINData(data.network?.chainId, data.pairAddress).value
                          ?.sub_categories || []
                      ).join('/') || '-.-'}
                    </span>
                  )
                }
              })
              extendColumns.push({
                title: 'MarketCap',
                key: 'MarketCap',
                align: 'center',
                render: (data: TradingDataItem) => {
                  // market_cap
                  return (
                    <span>
                      {DepinHook.getDePINData(data.network?.chainId, data.pairAddress).value
                        ?.market_cap
                        ? `$${formatBigNumber(
                            DepinHook.getDePINData(data.network?.chainId, data.pairAddress).value
                              ?.market_cap
                          )}`
                        : '-.-'}
                    </span>
                  )
                }
              })

              extendColumns.push({
                title: 'TotalDevices',
                key: 'TotalDevices',
                align: 'center',
                render: (data: TradingDataItem) => {
                  // total_devices
                  return (
                    <span>
                      {DepinHook.getDePINData(data.network?.chainId, data.pairAddress).value
                        ?.total_devices
                        ? formatBigNumber(
                            DepinHook.getDePINData(data.network?.chainId, data.pairAddress).value
                              ?.total_devices
                          )
                        : '-.-'}
                    </span>
                  )
                }
              })

              extendColumns.push({
                title: 'AvgDeviceCost',
                key: 'AvgDeviceCost',
                align: 'center',
                width: 120,
                render: (data: TradingDataItem) => {
                  // avg_device_price
                  // TODO: label confirm
                  return (
                    <span>
                      {DepinHook.getDePINData(data.network?.chainId, data.pairAddress).value
                        ?.avg_device_cost
                        ? `$${
                            DepinHook.getDePINData(data.network?.chainId, data.pairAddress).value
                              ?.avg_device_cost
                          }`
                        : '-.-'}
                    </span>
                  )
                }
              })

              extendColumns.push({
                title: 'DaysToBreakeven',
                key: 'DaysToBreakeven',
                align: 'center',
                width: 120,
                render: (data: TradingDataItem) => {
                  // days_to_breakeven
                  return (
                    <span>
                      {DepinHook.getDePINData(data.network?.chainId, data.pairAddress).value
                        ?.days_to_breakeven
                        ? formatBigNumber(
                            DepinHook.getDePINData(data.network?.chainId, data.pairAddress).value
                              ?.days_to_breakeven
                          )
                        : '-.-'}
                    </span>
                  )
                }
              })
              extendColumns.push({
                title: 'EstimatedDailyEarnings',
                key: 'EstimatedDailyEarnings',
                align: 'center',
                width: 146,
                render: (data: TradingDataItem) => {
                  // estimated_daily_earnings
                  return (
                    <span>
                      {DepinHook.getDePINData(data.network?.chainId, data.pairAddress).value
                        ?.estimated_daily_earnings
                        ? `$${
                            DepinHook.getDePINData(data.network?.chainId, data.pairAddress).value
                              ?.estimated_daily_earnings
                          }`
                        : '-.-'}
                    </span>
                  )
                }
              })
            }
          }
          break
      }

      return globalConfigStore.value.DataListParams
        ? [
            ...indexColumns,
            {
              title: <span class={props.mode !== 'hotsearch' ? '' : 'ml-2'}>Token</span>,
              key: 'token',
              fixed: 'left',
              align: TokenColProp.align,
              width: TokenColProp.width,
              render: (data: TradingDataItem) => {
                return (
                  <div
                    class="flex flex-nowrap items-center"
                    style={{
                      width: TokenColProp.width - 20 + 'px'
                    }}
                  >
                    {props.isStretch ? (
                      <Overlap
                        noOverlap
                        class="mr-2"
                        nodes={[
                          data.tokenW0Logo ? { logo: data.tokenW0Logo } : data.network,
                          data.dex
                        ].map(e => {
                          return {
                            ...(e || {}),
                            icon: e?.logo
                          } as nodeItem
                        })}
                      />
                    ) : null}
                    <div class="font-bold flex-1 text-color3 truncate" title={data.dex?.name}>
                      <span class="text-color1">{data.tokenPair[0]?.symbol || '--'}</span>
                      {(props.isStretch || props.mode === 'hotsearch') &&
                        ' /' + (data.tokenPair[1]?.symbol || '--')}
                    </div>
                  </div>
                )
              }
            },
            {
              title: customRenderSortTitle('Price', 'pairReportIM.priceW0USD'),
              key: 'price',
              align: 'right',
              width: 90,
              render: (data: TradingDataItem) => {
                return (
                  <span class="whitespace-nowrap">
                    {Number(data.price || 0) > 999999
                      ? formatBigNumber(data.price || 0)
                      : formatCurrencyWithUnitAndClearZero(Number(data.price || 0), 8)}
                  </span>
                )
              }
            },
            ...timeIntervalWithStrech,
            ...extendColumns,
            // {
            //   title: customRenderSortTitle(
            //     'Txns',
            //     getFullSortByString(
            //       'txns.total',
            //       globalConfigStore.value.DataListParams.timeInterval as string
            //     )
            //   ),
            //   key: 'txns.total',
            //   align: 'right',
            //   render: (data: TradingDataItem, index: number) => {
            //     return <span class="text-color2">{data.Txns ? formatCurrency(data.Txns) : 0}</span>
            //   }
            // },
            // {
            //   title: customRenderSortTitle(
            //     'Buys',
            //     getFullSortByString(
            //       'txns.buys',
            //       globalConfigStore.value.DataListParams.timeInterval as string
            //     )
            //   ),
            //   key: 'txns.buys',
            //   align: 'right',
            //   render: (data: TradingDataItem, index: number) => {
            //     return <span class="text-color2">{data.Buys ? formatCurrency(data.Buys) : 0}</span>
            //   }
            // },
            // {
            //   title: customRenderSortTitle(
            //     'Sells',
            //     getFullSortByString(
            //       'txns.sells',
            //       globalConfigStore.value.DataListParams.timeInterval as string
            //     )
            //   ),
            //   key: 'txns.sells',
            //   align: 'right',
            //   render: (data: TradingDataItem, index: number) => {
            //     return (
            //       <span class="text-color2">{data.Sells ? formatCurrency(data.Sells) : 0}</span>
            //     )
            //   }
            // },
            {
              title: customRenderSortTitle(
                'Vol',
                getFullSortByString(
                  'volume.total',
                  globalConfigStore.value.DataListParams.timeInterval as string
                )
              ),
              key: 'volume.total',
              align: 'right',
              render: (data: TradingDataItem) => {
                return (
                  <span class="text-color2">{data.Vol ? `$${formatBigNumber(data.Vol)}` : 0}</span>
                )
              }
            },
            {
              title: customRenderSortTitle('Liquidity', 'pairReportIM.liquidity'),
              key: 'liquidity',
              align: 'right',
              render: (data: TradingDataItem) => {
                return (
                  <span class="text-color2">
                    {data.Liquidity ? `$${formatBigNumber(data.Liquidity)}` : 0}
                  </span>
                )
              }
            },
            {
              title: customRenderSortTitle('FDV', 'pairReportIM.fdv'),
              key: 'fdv',
              align: 'right',
              render: (data: TradingDataItem) => {
                return (
                  <span class="text-color2">{data.FDV ? `$${formatBigNumber(data.FDV)}` : 0}</span>
                )
              }
            },
            {
              title: customRenderSortTitle('MKT Cap', 'pairReportIM.mktCap', undefined, {
                class: 'pr-4'
              }),
              key: 'mktCap',
              align: 'right',
              width: 120,
              render: (data: TradingDataItem) => {
                return (
                  <span class="pr-4 text-color2">
                    {data.MKTCap ? `$${formatBigNumber(data.MKTCap)}` : 0}
                  </span>
                )
              }
            }
          ]
        : []
    })

    const tableInstance = ref()
    const tableDomId = `myTable_${Math.ceil(Math.random() * 1e5)}`
    const scrollLeft = (left?: number) => {
      const tableDom = document.getElementById(tableDomId)
      const tableScrollDom = tableDom?.querySelector('.n-scrollbar-container')
      if (tableInstance.value && tableScrollDom) {
        const scrollLeft = tableScrollDom.scrollLeft + (left || 0)
        tableInstance.value.scrollTo({
          left: scrollLeft,
          top: tableScrollDom?.scrollTop || 0,
          behavior: 'smooth'
        })
      }
    }

    // scroll top
    if (process.client) {
      watch(
        () => globalConfigStore.value.DataListParams,
        () => {
          tableInstance.value.scrollTo({
            left: 0,
            top: 0
          })
        },
        {
          deep: true
        }
      )

      nextTick(() => {
        pageLoaded.value = true
      })
    }

    ctx.expose({
      scrollLeft
    })

    return {
      columns,
      globalConfigStore,
      tableInstance,
      tableDomId,
      pairDetail,
      DePINColWidth
    }
  },
  render() {
    return (
      <UTable
        id={this.tableDomId}
        class="mobileFixTableHeihgt"
        ref={ref => (this.tableInstance = ref)}
        loading={this.loading}
        columns={this.columns}
        scroll-x={(this.columns.length > 15 ? 1220 : 1130) + this.DePINColWidth}
        data={this.dataList}
        v-slots={{
          loading() {
            return <Loading />
          }
        }}
        {...Object.assign(
          {
            flexHeight: true
          },
          this.tableProps
        )}
        style={{
          '--n-box-shadow-after': `inset 12px 0 8px -12px ${
            this.globalConfigStore.theme === 'dark' ? '#000' : 'rgba(0, 0, 0, 0.3)'
          }`
        }}
        size="small"
        bordered={false}
        row-class-name={(row: any) =>
          'cursor-pointer' + (row.pairId === this.pairDetail?.id ? ' tableHiLightRow' : '')
        }
        rowProps={(row: any) => {
          return {
            onClick: (e: any) => {
              if (!e.target?.classList.contains('ignoreClick')) {
                this.$emit('rowClick', row)
              }
            }
          }
        }}
      />
    )
  }
})
