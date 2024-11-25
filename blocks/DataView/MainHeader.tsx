import { useMutationObserver } from '@vueuse/core'
import HeaderAgeFilter from './components/HeaderAgeFilter'
import HeaderDexFilter from './components/HeaderDexFilter'
import HeaderGainerFilter from './components/HeaderGainerFilter'
import HeaderTagFilter from './components/HeaderTagFilter'
import HeaderTopFilter from './components/HeaderTopFilter'
import TrendTypeSelector from './components/TrendTypeSelector'
import { getTrendTypeUpdate } from '@/blocks/DataView/components/TrendTypeSelector'
import {
  NetworkSelector,
  DexSelector,
  DexShowcase,
  ChainShowcase
} from '@/components/MultiSelector'

import { DataListParamsType } from '@/types'
import { urlParams } from '@/utils/client'
import { timeRangeToSocketMap } from '@/utils/trading'

export const setChannelFilter = (channelType: number, timeInterval: string) => {
  // set channel filter
  let updateParams: DataListParamsType = {
    liquidityMin: undefined,
    liquidityMax: undefined,
    priceChangeMax: undefined,
    pairAgeMax: undefined,
    pairAgeMin: undefined,
    priceChangeAbsMax: undefined,
    priceChangeAbsMin: undefined,
    priceChangeMin: undefined,
    txnsBuysMax: undefined,
    txnsBuysMin: undefined,
    txnsMax: undefined,
    txnsMin: undefined,
    txnsSellsMax: undefined,
    txnsSellsMin: undefined,
    viewsMax: undefined,
    viewsMin: undefined,
    volumeChangeMax: undefined,
    volumeChangeMin: undefined,
    volumeMax: undefined,
    volumeMin: undefined,
    rankBy: '',
    rankType: 0,
    timeInterval
  }

  switch (channelType) {
    case 1:
      // Hot pairs
      updateParams.rankBy = `pairReportIM.${timeRangeToSocketMap(timeInterval)}.views`
      updateParams.rankType = -1
      updateParams.viewsMin = 1
      break
    case 2:
      // All pairs
      updateParams.rankBy = `pairReportIM.lastTxAt`
      updateParams.rankType = -1
      break
    case 3:
      // New pairs
      updateParams.rankBy = `createdAt`
      updateParams.rankType = -1
      break
    case 4:
      // Trends
      // newRankBy = `pairReportIM.${timeRangeToSocketMap(timeInterval)}.priceChangeAbs`
      // newRankType = -1
      updateParams = getTrendTypeUpdate(2)
      break
    case 5:
      // Gainers & Losers
      updateParams.rankBy = `pairReportIM.${timeRangeToSocketMap(timeInterval)}.priceChange`
      updateParams.rankType = -1
      break
    case 6:
      // Ranking
      updateParams.rankBy = `pairReportIM.${timeRangeToSocketMap(timeInterval)}.volume.total`
      updateParams.rankType = -1
      updateParams.chains = urlParams.chains ? (urlParams.chains as string).split(',') : []
      updateParams.dexs = urlParams.dexs ? (urlParams.dexs as string).split(',') : []
      break
    default:
  }

  return updateParams
}

const navIconClass = 'h-4 mr-1 w-4 align-middle -mt-[3px]'

export const mainNavs = ref<
  {
    name: string
    value: number
    icon: any
    hide?: boolean
  }[]
>([
  {
    name: 'Watchlist',
    value: 7,
    icon: <nuxt-icon name="outlined/star" class={navIconClass} />,
    hide: true
  },
  {
    name: 'Trends',
    value: 4,
    icon: <nuxt-icon name="outlined/trend" class={navIconClass} />
  },
  {
    name: 'New Pairs',
    value: 3,
    icon: <nuxt-icon name="outlined/new" class={navIconClass} />
  },
  {
    name: 'All Pairs',
    value: 2,
    icon: <nuxt-icon name="outlined/pair" class={navIconClass} />
  },
  {
    name: 'Most Viewed',
    value: 1,
    icon: <nuxt-icon name="outlined/hot" class={navIconClass} />
  },
  {
    name: 'Launchpool',
    value: 9,
    icon: <nuxt-icon name="outlined/hot" class={navIconClass} />
  },
  {
    name: 'Ranking',
    value: 6,
    icon: <nuxt-icon name="outlined/rank" class={navIconClass} />
  }
  // {
  //   name: 'Gainers & Losers',
  //   value: 5,
  //   icon: <VictorOutlined class={navIconClass} />
  // },
  // {
  //   name: 'Launch',
  //   value: 0,
  //   link: 'https://welaunch.work',
  //   icon: <nuxt-icon name="outlined/share" class={navIconClass} />
  // }
])

export default defineComponent({
  name: 'MainHeader',
  setup() {
    const globalConfigStore = useGlobalConfigStore()
    const currentPairMarking = useCurrentPairMarking()
    const router = useRouter()
    const mainNavRef = ref()
    const subNavRef = ref()
    const LardgeScreen = useLardgeScreen()
    const envType = useEnvType()
    const handleMainNavArr = (direct: 'left' | 'right') => {
      if (mainNavRef.value) {
        switch (direct) {
          case 'left':
            mainNavRef.value.scrollLeft -= 200
            break
          case 'right':
            mainNavRef.value.scrollLeft += 200
            break
        }
      }
    }
    const handleSubNavArr = (direct: 'left' | 'right') => {
      if (subNavRef.value) {
        switch (direct) {
          case 'left':
            subNavRef.value.scrollLeft -= 400
            break
          case 'right':
            subNavRef.value.scrollLeft += 400
            break
        }
      }
    }

    const showMainNavArr = computed(
      () => !LardgeScreen.value || globalConfigStore.value.currentExpand !== 'left'
    )

    const showSubNavArr = ref(false)

    useMutationObserver(
      subNavRef,
      () => {
        const el = subNavRef.value
        showSubNavArr.value = el && el.scrollWidth > el.clientWidth
      },
      {
        childList: true,
        subtree: true
      }
    )

    watch(
      () => globalConfigStore.value.currentExpand,
      (newVal, oldVal) => {
        if (globalConfigStore.value.DataListParams.channelType === 6) {
          if (newVal === 'left') {
            showSubNavArr.value = false
          } else {
            showSubNavArr.value = true
          }
        }
      }
    )
    const currentChannelType = computed(
      () => globalConfigStore.value.DataListParams.channelType as number
    )
    const showCloseBtn = ref(false)
    const rebackPairDetailUrl = ref()

    watch(
      () => currentPairMarking.value,
      (newVal, oldVal) => {
        showCloseBtn.value = !!(oldVal && LardgeScreen.value)

        if (newVal) {
          // move the main nav to the left or right
          if (
            globalConfigStore.value.DataListParams.channelType &&
            mainNavs.value
              .slice(0, 3)
              .map(e => e.value)
              .includes(globalConfigStore.value.DataListParams.channelType)
          ) {
            nextTick(() => {
              setTimeout(() => handleMainNavArr('left'), 1000)
            })
          } else {
            nextTick(() => {
              setTimeout(() => handleMainNavArr('right'), 1000)
            })
          }
        }
      },
      {
        deep: true
      }
    )

    const rebackDetail = async () => {
      router.push(rebackPairDetailUrl.value)
    }

    const handleMainNavClick = async (item: any) => {
      if (item.link) {
        clientOpen(item.link)
      } else {
        router.push(`/${item.name.replaceAll(' ', '').toLowerCase()}${window.location.search}`)
      }
    }

    const routeWithChainsAndDexs = async (chains: string[], dexs: string[]) => {
      if (!dexs.length && !chains.length) {
        router.push(`/${window.location.search}`)
      } else {
        router.push(
          `/${chains?.length ? chains.join(',') : 'all'}${
            dexs.length ? '/dex/' + dexs.join(',') : ''
          }${window.location.search}`
        )
      }
    }

    const embededIsStretch = useEmbededIsStretch()

    const handleCloseDetail = () => {
      embededIsStretch.value = false
      rebackPairDetailUrl.value = router.currentRoute.value.fullPath
      if (process.client && history.state?.back) {
        globalConfigStore.value.saveListState = true
        router.push(history.state.back)
      } else {
        router.replace(`/${window.location.search}`)
      }
    }

    const showCaseLength = computed(() => {
      const width = window.innerWidth
      let result
      if (width < 460) {
        result = 2
      } else if (width < 1280) {
        result = 5
      } else if (width < 1366) {
        result = 7
      } else if (width < 1440) {
        result = 8
      } else if (width < 1920) {
        result = 9
      } else if (width < 2160) {
        result = 14
      } else {
        result = 16
      }
      return result
    })
    const handleCreateLaunchpad = () => {
      clientOpen(`${import.meta.env[envType.value]}/launchpad/list`)
    }

    if (process.client) {
      setTimeout(() => {
        mainNavs.value[0].hide = LardgeScreen.value
      })
    }

    return {
      globalConfigStore,
      mainNavs,
      mainNavRef,
      subNavRef,
      handleMainNavArr,
      handleSubNavArr,
      showMainNavArr,
      showSubNavArr,
      showCloseBtn,
      rebackDetail,
      handleMainNavClick,
      routeWithChainsAndDexs,
      handleCloseDetail,
      showCaseLength,
      handleCreateLaunchpad,
      currentChannelType,
      LardgeScreen
    }
  },
  render() {
    const toggleBtnClass =
      'cursor-pointer h-5 -top-0.5 -right-0.5 text-color2 w-5 z-50 absolute hover:text-primary'

    const mainArrClass =
      'opacity-0 cursor-pointer flex text-center top-0 bottom-0 <lg:hide text-color3 w-4 items-center absolute hover:bg-bg3 hover:text-primary hover:opacity-100 z-49'

    return (
      <>
        {/* expand btn */}
        {this.globalConfigStore.currentExpand !== 'left' && this.LardgeScreen && (
          <nuxt-icon
            name="outlined/expand-right"
            class={toggleBtnClass}
            onClick={this.handleCloseDetail}
          />
        )}
        {/* reduce btn */}
        {this.globalConfigStore.currentExpand === 'left' && this.showCloseBtn && (
          <nuxt-icon name="outlined/reduce" class={toggleBtnClass} onClick={this.rebackDetail} />
        )}
        {/* mainNav */}
        <div
          class={`border-color-border border-b-1 px-2 select-none h-16 relative flex items-center <lg:text-base`}
        >
          <ul
            class="bg-color-body font-semibold h-full pt-4.5 text-color2 z-2 whitespace-nowrap overflow-x-scroll overflow-y-hidden thin-scroll relative"
            style={{ scrollBehavior: 'smooth' }}
            ref={ref => (this.mainNavRef = ref)}
          >
            {this.mainNavs
              .filter(e => !e.hide)
              .map(item => (
                <li
                  class={`rounded-sm cursor-pointer h-7 mr-2 px-2 leading-7 relative inline-block hover:text-primary ${
                    this.currentChannelType === item.value ? 'bg-bg3 text-primary' : ''
                  }`}
                  onClick={() => this.handleMainNavClick(item)}
                  title={'channelType=' + this.currentChannelType}
                >
                  {/* {item.icon} */}
                  {item.name}
                </li>
              ))}
          </ul>
          {this.globalConfigStore.currentExpand === 'left' && this.LardgeScreen && (
            <div
              class="rounded-sm cursor-pointer flex bg-bg3 text-primary text-xs px-2 top-4 right-2 leading-7 z-1 items-center absolute hover:bg-primary-bg"
              onClick={this.handleCreateLaunchpad}
            >
              Create Launchpad <nuxt-icon name="outlined/share" class="h-4 ml-0.5 w-4" />
            </div>
          )}

          {/* arr btns */}
          {this.showMainNavArr && (
            <>
              <div class={mainArrClass + ' left-0'} onClick={() => this.handleMainNavArr('left')}>
                <nuxt-icon name="filled/arr-left" class="flex-1 h-2" />
              </div>
              <div class={mainArrClass + ' right-0'} onClick={() => this.handleMainNavArr('right')}>
                <nuxt-icon name="filled/arr-right" class="flex-1 h-2" />
              </div>
            </>
          )}
        </div>

        {/* subNav hide when channelType is not watchlist */}
        {![7, 9].includes(this.currentChannelType) ? (
          <div
            class={
              'px-2 relative border-b-1 border-color-border text-xs <lg:text-sm' +
              (this.currentChannelType === 6 ? '' : ' h-10')
            }
          >
            <div
              class={`thin-scroll flex h-full items-center overflow-x-scroll overflow-y-hidden`}
              style={{ scrollBehavior: 'smooth' }}
              ref={ref => (this.subNavRef = ref)}
            >
              {this.currentChannelType === 0 && (
                <HeaderDexFilter
                  value={this.globalConfigStore.DataListParams?.dexs}
                  onChange={value => {
                    this.routeWithChainsAndDexs(
                      this.globalConfigStore.DataListParams.chains || [],
                      value
                    )
                  }}
                />
              )}
              {this.currentChannelType === 4 && <TrendTypeSelector class="mr-3" />}
              {this.currentChannelType === 5 && <HeaderGainerFilter class="mr-3" />}
              {/* Networks selector */}
              {![0, 2, 4, 6].includes(this.currentChannelType) && (
                <NetworkSelector
                  class="mr-2"
                  value={this.globalConfigStore.DataListParams?.chains}
                  onChange={value => {
                    if (this.globalConfigStore.DataListParams) {
                      // this.globalConfigStore.DataListParams.chains = value
                      // this.globalConfigStore.DataListParams.page = 1
                      this.routeWithChainsAndDexs(
                        value,
                        this.globalConfigStore.DataListParams.dexs || []
                      )
                    }
                  }}
                />
              )}
              {/* Dexes selector */}
              {![0, 2, 4, 6].includes(this.currentChannelType) && (
                <DexSelector
                  class="mr-2"
                  value={this.globalConfigStore.DataListParams?.dexs}
                  onChange={value => {
                    this.routeWithChainsAndDexs(
                      this.globalConfigStore.DataListParams.chains || [],
                      value
                    )
                  }}
                />
              )}

              {this.currentChannelType === 1 && <HeaderTopFilter class="mr-3" />}

              {this.currentChannelType === 3 && <HeaderAgeFilter class="mr-3" />}

              {![0, 3, 4, 6].includes(this.currentChannelType) && <HeaderTagFilter class="mr-3" />}

              {this.currentChannelType === 6 && (
                <div
                  class={`py-2${
                    this.globalConfigStore.currentExpand === 'left' ? ' flex-1 overflow-hidden' : ''
                  }`}
                >
                  <ChainShowcase
                    class="mb-2"
                    showLength={this.showCaseLength}
                    value={this.globalConfigStore.DataListParams?.chains}
                    onChange={value => {
                      this.globalConfigStore.DataListParams.chains = value
                    }}
                  />
                  <DexShowcase
                    showLength={this.showCaseLength}
                    value={this.globalConfigStore.DataListParams?.dexs}
                    onChange={value => {
                      this.globalConfigStore.DataListParams.dexs = value
                    }}
                  />
                </div>
              )}
            </div>
            {/* arr btns */}
            {this.showSubNavArr && (
              <>
                <div class={mainArrClass + ' left-0'} onClick={() => this.handleSubNavArr('left')}>
                  <nuxt-icon name="filled/arr-left" class="flex-1 h-2" />
                </div>
                <div
                  class={mainArrClass + ' right-0'}
                  onClick={() => this.handleSubNavArr('right')}
                >
                  <nuxt-icon name="filled/arr-right" class="flex-1 h-2" />
                </div>
              </>
            )}
          </div>
        ) : null}
      </>
    )
  }
})
