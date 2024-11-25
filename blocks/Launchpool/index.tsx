import { UPagination, UTable } from '@/uComponents'

import CountDown from './components/CountDown'
import LaunchpoolType from './components/LaunchpoolType'
import Loading from '@/components/Loading'
import { getNetByChainId } from '@/constants'
import { services } from '@/services'
import { CrowdfundingItem } from '@/types'
import { formatToFloor } from '@/utils/numberFormat'
import LaunchTabs from './components/LaunchTabs'
import LaunchPlatForm from './components/LaunchPlatForm'
import { validateAllZero, changeTime } from '@/utils/valid'

export default defineComponent({
  name: 'Launchpool',
  setup(props, ctx) {
    const globalConfigStore = useGlobalConfigStore()
    const loading = ref(false)
    const envType = useEnvType()
    const queryParam = ref({
      status: 2,
      statusTabs: 1,
      launchpoolPlatform: 2,
      page: 1,
      size: 50
    })
    const totalCount = ref(0)
    const listData = ref<CrowdfundingItem[]>([])

    const fetchData = async function (queryUrl: string) {
      loading.value = true
      const { error, data } = await services[queryUrl]({
        page: queryParam.value.page,
        size: queryParam.value.size,
        launchpoolPlatform: queryParam.value.launchpoolPlatform,
        status: queryParam.value.status
      })
      if (data && data.list && data.list.length > 0) {
        data.list = data.list.map(i => {
          i.start_time && (i.start_time = changeTime(i.start_time))
          i.end_time && (i.end_time = changeTime(i.end_time))
          i.started_at && (i.start_time = changeTime(i.started_at))
          i.ended_at && (i.end_time = changeTime(i.ended_at))
          i.liquidity_rate = i.liquidity_rate * 100
          if (!validateAllZero(i.dex_router)) {
            i.dex_router = 'Pegasys'
            if (getNetByChainId(i.chain_id)?.shortName == 'Syscoin') {
              i.dex_router_url = 'https://legacy.pegasys.fi/'
            }
            if (getNetByChainId(i.chain_id)?.shortName == 'Rollux') {
              i.dex_router_url = 'https://app.pegasys.fi'
            }
          } else {
            i.dex_router = '-.-'
          }
          return i
        })
      }

      totalCount.value = data?.total || 0
      listData.value = data?.list || []

      loading.value = false
    }

    const handleLaunchType = (type: string, value: number) => {
      if (value) {
        queryParam.value.page = 1
        queryParam.value[type] = value
      } else {
        clientOpen(`${import.meta.env[envType.value]}/launchpad/list`)
      }
    }

    watch(
      () => queryParam.value,
      () => {
        if (queryParam.value.statusTabs == 1) {
          fetchData('Launchpools@get-fair-launchpools')
        } else {
          fetchData('Launchpools@get-sale-launchpools')
        }
        if (queryParam.value.launchpoolPlatform == 1) {
          // WELaunch
          envType.value = 'VITE_LAUNCH_URL_WeLAUNCH'
        } else if (queryParam.value.launchpoolPlatform == 2) {
          // GoRollux
          envType.value = 'VITE_LAUNCH_URL_GOROLLUX'
        } else if (queryParam.value.launchpoolPlatform == 3) {
          // OPSIDE
          envType.value = 'VITE_LAUNCH_URL_OPSIDE'
        }
      },
      {
        deep: true
      }
    )

    fetchData('Launchpools@get-fair-launchpools')

    const columns = computed(() => {
      const col2 = [
        {
          title: 'Network',
          key: 'Network',
          render: (data: CrowdfundingItem, index: number) => {
            return <div class="truncate">{getNetByChainId(data.chain_id)?.shortName || '-.-'}</div>
          },
          width: 150,
          align: 'center'
        }
      ]
      if (queryParam.value.statusTabs == 1) {
        const col3 =
          queryParam.value.status === 2
            ? [
                {
                  title: 'Progress',
                  key: 'Progress',
                  render: (data: CrowdfundingItem, index: number) => {
                    return (
                      <div class="text-color-up">{`${formatToFloor(
                        (Number(formatToFloor(Number(data.raise_balance), 8)) /
                          Number(formatToFloor(Number(data.raise_goal), 8))) *
                          100,
                        4
                      )}%`}</div>
                    )
                  },
                  width: 100,
                  align: 'center'
                }
              ]
            : [
                {
                  title: queryParam.value.status === 2 ? 'Countdown' : 'Starts In',
                  key: 'Countdown',
                  render: (data: CrowdfundingItem, index: number) => {
                    return <CountDown dataInfo={data} />
                  },
                  width: 120,
                  align: 'center'
                }
              ]

        return [
          {
            title: <span class="pl-2.5">Project</span>,
            key: 'Project',
            render: (data: CrowdfundingItem, index: number) => {
              return (
                <div class="flex pl-2 items-center">
                  {data.startup?.logo ? (
                    <img
                      src={data.startup.logo}
                      class="bg-white rounded-full object-cover h-4 mr-2 w-4"
                    />
                  ) : (
                    <div class="bg-white rounded-full h-4 mr-2 leading-0 w-4">
                      <nuxt-icon name="filled/startupLogo" class="h-3 mt-0.5 ml-0.5 w-3" />
                    </div>
                  )}
                  <strong class="flex-1 text-color1 truncate">{data.startup?.name}</strong>
                </div>
              )
            }
          },
          ...(globalConfigStore.value.currentExpand === 'left' ? col2 : col3),
          ...(globalConfigStore.value.currentExpand === 'left' ? col3 : col2),
          {
            title: 'Raise Goal',
            key: 'Raise Goal',
            render: (data: CrowdfundingItem, index: number) => {
              return (
                <div>
                  <span class="text-color1">{data.raise_goal}</span>
                  {` ${data.buy_token_symbol}`}
                </div>
              )
            },
            width: 100,
            align: 'center'
          },
          {
            title: 'ILO Rate',
            key: 'Rate',
            render: (data: CrowdfundingItem, index: number) => {
              return (
                <div>
                  <span class="text-color1">1</span>
                  {` ${data.buy_token_symbol} = `}
                  <span class="text-color1">{`${data.buy_price}`}</span>
                  {` ${data.sell_token_symbol}`}
                </div>
              )
            },
            align: 'center'
          },
          {
            title: 'Investors',
            key: 'Investors',
            render: (data: CrowdfundingItem, index: number) => {
              return data.investors
            },
            width: 100,
            align: 'center'
          },
          {
            title: 'Max Buy',
            key: 'Max Buy',
            render: (data: CrowdfundingItem, index: number) => {
              return (
                <div>
                  <span class="text-color1">{data.max_buy_amount}</span>
                  {` ${data.buy_token_symbol}`}
                </div>
              )
            },
            width: 100,
            align: 'center'
          },
          {
            title: 'Min Buy',
            key: 'Min Buy',
            render: (data: CrowdfundingItem, index: number) => {
              return !+data.min_buy_amount
                ? '-.-'
                : `${data.min_buy_amount} ${data.buy_token_symbol}`
            },
            width: 100,
            align: 'center'
          },
          ...(queryParam.value.status === 2
            ? [
                {
                  title: queryParam.value.status === 2 ? 'Countdown' : 'Starts In',
                  key: 'Countdown',
                  render: (data: CrowdfundingItem, index: number) => {
                    return <CountDown dataInfo={data} />
                  },
                  width: 120,
                  align: 'center'
                }
              ]
            : []),
          {
            title: 'Swap Ratio',
            key: 'Swap Ratio',
            render: (data: CrowdfundingItem, index: number) => {
              return `${data.swap_percent}%`
            },
            width: 100,
            align: 'center'
          },
          {
            title: 'Sell Tax',
            key: 'Sell Tax',
            render: (data: CrowdfundingItem, index: number) => {
              return <div class="text-color-down">{`${data.sell_tax}%`}</div>
            },
            width: 100,
            align: 'center'
          },
          {
            title: 'Max Sell',
            key: 'Max Sell',
            render: (data: CrowdfundingItem, index: number) => {
              return <div class="text-color-down">{`${data.max_sell_percent}%`}</div>
            },
            width: 100,
            align: 'center'
          },
          {
            title: 'Dex',
            key: 'Dex',
            render: (data: CrowdfundingItem, index: number) => {
              return (
                <span
                  class="cursor-pointer hover:underline"
                  onClick={e => {
                    e.stopPropagation()
                    data.dex_router != '-.-' && clientOpen(data.dex_router_url)
                  }}
                >
                  {data.dex_router}
                </span>
              )
            },
            width: 100,
            align: 'center'
          },
          {
            title: 'View',
            key: 'View',
            render: (data: CrowdfundingItem, index: number) => {
              return <span class="cursor-pointer text-primary hover:underline">View</span>
            },
            width: 80,
            align: 'center'
          }
        ]
      } else {
        const col3 =
          queryParam.value.status === 2
            ? [
                {
                  title: 'Progress',
                  key: 'Progress',
                  render: (data: CrowdfundingItem, index: number) => {
                    return (
                      <div class="text-color-up">{`${formatToFloor(
                        (Number(formatToFloor(Number(data.invest_token_balance), 8)) /
                          Number(formatToFloor(Number(data.soft_cap), 8))) *
                          100,
                        4
                      )}%`}</div>
                    )
                  },
                  width: 100,
                  align: 'center'
                }
              ]
            : [
                {
                  title: queryParam.value.status === 2 ? 'Countdown' : 'Starts In',
                  key: 'Countdown',
                  render: (data: CrowdfundingItem, index: number) => {
                    return <CountDown dataInfo={data} />
                  },
                  width: 120,
                  align: 'center'
                }
              ]

        return [
          {
            title: <span class="pl-2.5">Project</span>,
            key: 'Project',
            render: (data: CrowdfundingItem, index: number) => {
              return (
                <div class="flex pl-2 items-center">
                  {data.startup?.logo ? (
                    <img
                      src={data.startup.logo}
                      class="bg-white rounded-full object-cover h-4 mr-2 w-4"
                    />
                  ) : (
                    <div class="bg-white rounded-full h-4 mr-2 leading-0 w-4">
                      <nuxt-icon name="filled/startupLogo" class="h-3 mt-0.5 ml-0.5 w-3" />
                    </div>
                  )}
                  <strong class="flex-1 text-color1 truncate">{data.startup?.name}</strong>
                </div>
              )
            }
          },
          ...(globalConfigStore.value.currentExpand === 'left' ? col2 : col3),
          ...(globalConfigStore.value.currentExpand === 'left' ? col3 : col2),
          {
            title: 'Soft/Hard',
            key: 'Soft/Hard',
            render: (data: CrowdfundingItem, index: number) => {
              return (
                <div>
                  <span class="text-color1">{data.soft_cap + ` ${data.invest_token_symbol}`} </span>
                  -{` ${data.hard_cap}` + ` ${data.invest_token_symbol}`}
                </div>
              )
            },
            width: 140,
            align: 'center'
          },
          {
            title: 'ILO Rate',
            key: 'Rate',
            render: (data: CrowdfundingItem, index: number) => {
              return (
                <div>
                  <span class="text-color1">1</span>
                  {` ${data.invest_token_symbol} = `}
                  <span class="text-color1">{`${data.presale_token_balance}`}</span>
                  {` ${data.presale_token_symbol}`}
                </div>
              )
            },
            align: 'center'
          },
          {
            title: 'Investors',
            key: 'Investors',
            render: (data: CrowdfundingItem, index: number) => {
              return data.investors
            },
            width: 100,
            align: 'center'
          },
          {
            title: 'Max Buy',
            key: 'Max Buy',
            render: (data: CrowdfundingItem, index: number) => {
              return (
                <div>
                  <span class="text-color1">{data.max_invest_amount}</span>
                  {` ${data.invest_token_symbol}`}
                </div>
              )
            },
            width: 100,
            align: 'center'
          },
          {
            title: 'Min Buy',
            key: 'Min Buy',
            render: (data: CrowdfundingItem, index: number) => {
              return !+data.min_invest_amount
                ? '-.-'
                : `${data.min_invest_amount} ${data.invest_token_symbol}`
            },
            width: 100,
            align: 'center'
          },
          ...(queryParam.value.status === 2
            ? [
                {
                  title: queryParam.value.status === 2 ? 'Countdown' : 'Starts In',
                  key: 'Countdown',
                  render: (data: CrowdfundingItem, index: number) => {
                    return <CountDown dataInfo={data} />
                  },
                  width: 120,
                  align: 'center'
                }
              ]
            : []),
          {
            title: 'Liquidity Ratio',
            key: 'Liquidity Ratio',
            render: (data: CrowdfundingItem, index: number) => {
              return `${data.liquidity_rate}%`
            },
            width: 100,
            align: 'center'
          },
          {
            title: 'Dex',
            key: 'Dex',
            render: (data: CrowdfundingItem, index: number) => {
              return (
                <span
                  class="cursor-pointer hover:underline"
                  onClick={e => {
                    e.stopPropagation()
                    data.dex_router != '-.-' && clientOpen(data.dex_router_url)
                  }}
                >
                  {data.dex_router}
                </span>
              )
            },
            width: 100,
            align: 'center'
          },
          {
            title: 'View',
            key: 'View',
            render: (data: CrowdfundingItem, index: number) => {
              return <span class="cursor-pointer text-primary hover:underline">View</span>
            },
            width: 80,
            align: 'center'
          }
        ]
      }
    })
    const openDetail = (id?: number) => {
      id && clientOpen(`${import.meta.env[envType.value]}/launchpad/${id}`)
    }

    // clear list cache
    globalConfigStore.value.DataListCache = []

    return {
      globalConfigStore,
      queryParam,
      totalCount,
      loading,
      listData,
      handleLaunchType,
      columns,
      openDetail
    }
  },
  render() {
    return (
      <div class="relative lg:flex lg:flex-col lg:h-full">
        <div class="flex whitespace-nowrap overflow-x-scroll overflow-y-hidden thin-scroll">
          <LaunchpoolType
            current={this.queryParam.status}
            onChange={val => this.handleLaunchType('status', val)}
          />
          <LaunchTabs
            current={this.queryParam.statusTabs}
            onChange={val => this.handleLaunchType('statusTabs', val)}
          />
          <LaunchPlatForm
            current={this.queryParam.launchpoolPlatform}
            onChange={val => this.handleLaunchType('launchpoolPlatform', val)}
          />
        </div>

        <div class="flex-1">
          <UTable
            class="h-full mobileFixTableHeihgt"
            flexHeight={true}
            bordered={false}
            size="small"
            row-class-name="cursor-pointer"
            data={this.listData}
            scroll-x={this.queryParam.status === 2 ? 1590 : 1500}
            loading={this.loading}
            v-slots={{
              loading() {
                return <Loading />
              }
            }}
            columns={this.columns as any}
            rowProps={(row: any) => {
              return {
                onClick: (e: any) => {
                  this.openDetail(row.id)
                }
              }
            }}
          />
        </div>

        {this.totalCount > this.queryParam.size && (
          <UPagination
            v-model:page={this.queryParam.page}
            pageSizes={[this.queryParam.size]}
            itemCount={this.totalCount}
            pageSlot={7}
            style={{ margin: '10px auto', justifyContent: 'center' }}
          />
        )}
      </div>
    )
  }
})
