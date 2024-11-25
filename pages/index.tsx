import DataDetail from '@/blocks/DataDetail'
import DataView from '@/blocks/DataView'
import { mainNavs, setChannelFilter } from '@/blocks/DataView/MainHeader'
import ExtentionBar from '@/blocks/ExtentionBar'
import { formatCurrencyWithClearZero } from '@/utils/number'
import { urlParams } from '@/utils/client'
import { useMediaQuery } from '@vueuse/core'
import { loadingBar } from '@/uComponents'

const pannelClass = 'overflow-hidden relative'

const LandingPage = defineComponent({
  name: 'LandingPage',
  setup() {
    const embededIsStretch = useEmbededIsStretch()
    const globalConfigStore = useGlobalConfigStore()
    const route = useRoute()
    const router = useRouter()
    const Pair = usePair()
    const currentPairMarking = useCurrentPairMarking()
    const networkHook = useNetwork()
    const dexHook = useDex()
    const seoMetaInfo = useSeoMetaInfo()
    const LardgeScreen = useLardgeScreen()
    const resetDetailLoading = () => {
      globalConfigStore.value.currentHandleDetail = undefined
      loadingBar.finish()
    }

    const pageInit = async () => {
      if (route.params.network && route.params.contract) {
        // pair detail
        globalConfigStore.value.currentExpand = 'center'
        embededIsStretch.value = true
        const [networks, pairDetail] = await Promise.all([
          networkHook.getNetByNames(((route.params.network || '') as string).split(',')),
          Pair.setCurrent({
            pairMarking: `${route.params.network},${route.params.contract}`
          })
        ])

        // Set title
        if (pairDetail) {
          seoMetaInfo.value.title = seoMetaInfo.value.ogTitle = `${
            pairDetail.tokenW0Info?.symbol
          } $${formatCurrencyWithClearZero(pairDetail.pairReportIM?.priceW0USD)} -TokenChart.in`
          if (networks.length) {
            seoMetaInfo.value.description = seoMetaInfo.value.ogDescription = `Track ${
              pairDetail.tokenW0Info?.symbol
            } realtime price charts, trading history and info on ${networks
              .map(e => e.description || e.shortName)
              .join('&')}`
          }
        }
        // console.log('detai seoMetaInfo=', seoMetaInfo.value)
      } else if (route.params.network && route.params.dexParameter) {
        // network and dex
        const [networks, dexs] = await Promise.all([
          networkHook.getNetByNames(((route.params.network || '') as string).split(',')),
          dexHook.getDexById(((route.params.dexParameter || '') as string).split(','))
        ])

        globalConfigStore.value.currentExpand = 'left'
        resetDetailLoading()
        embededIsStretch.value = false
        // Set title
        seoMetaInfo.value.title = seoMetaInfo.value.ogTitle = networks.length
          ? `${dexs.map(e => e.name).join('&')} on ${networks
              .map(e => e.description || e.shortName)
              .join('&')} -TokenChart.in`
          : `${dexs.map(e => e.name).join('&')} -TokenChart.in`
        if (globalConfigStore.value.saveListState) {
          console.warn('back from detail, save list state')
          globalConfigStore.value.saveListState = false
          return
        }
        // set chain
        if (globalConfigStore.value.DataListParams.chains?.join(',') !== route.params.network) {
          globalConfigStore.value.DataListParams.chains =
            route.params.network === 'all' ? [] : (route.params.network as string).split(',')
          globalConfigStore.value.DataListParams.page = 1
        }
        // set dex
        if (globalConfigStore.value.DataListParams.dexs?.join(',') !== route.params.dexParameter) {
          globalConfigStore.value.DataListParams.dexs = (route.params.dexParameter as string).split(
            ','
          )
          globalConfigStore.value.DataListParams.page = 1
        }
      } else if (route.params.network && route.params.categories) {
        // allpair of categories
        const MainNavItem =
          route.params.network && !Array.isArray(route.params.network)
            ? mainNavs.value.find(
                item => item.name.replaceAll(' ', '').toLowerCase() === route.params.network
              )
            : undefined
        if (MainNavItem) {
          globalConfigStore.value.currentExpand = 'left'
          resetDetailLoading()
          embededIsStretch.value = false
          console.log('trigger category:', MainNavItem.name, route.params.categories)
          // Set title
          seoMetaInfo.value.title =
            seoMetaInfo.value.ogTitle = `${MainNavItem.name} of ${route.params.categories} -TokenChart.in`
          if (globalConfigStore.value.saveListState) {
            console.warn('back from detail, save list state')
            globalConfigStore.value.saveListState = false
            return
          }

          const updateParams = {
            or: undefined,
            sortType: undefined,
            sortBy: undefined,
            channelType: MainNavItem.value,
            page: 1,
            size: undefined,
            disablePaginate: false,
            ...setChannelFilter(
              MainNavItem.value,
              globalConfigStore.value.DataListParams.timeInterval!
            ),
            categories: Array.isArray(route.params.categories)
              ? route.params.categories
              : [route.params.categories]
          }
          if (!globalConfigStore.value.routeInitMark) {
            updateParams.chains = []
            updateParams.dexs = []
          }

          Object.assign(globalConfigStore.value.DataListParams, updateParams)
          if (globalConfigStore.value.DataListParams.channelType !== 6) {
            delete urlParams.chains
            delete urlParams.dexs
          }
        }
      } else if (route.params.network) {
        globalConfigStore.value.currentExpand = 'left'
        resetDetailLoading()
        embededIsStretch.value = false

        const MainNavItem =
          route.params.network && !Array.isArray(route.params.network)
            ? mainNavs.value.find(
                item => item.name.replaceAll(' ', '').toLowerCase() === route.params.network
              )
            : undefined
        // main channel
        if (MainNavItem) {
          console.log('trigger main nav', MainNavItem.value)
          // Set title
          seoMetaInfo.value.title = seoMetaInfo.value.ogTitle = `${MainNavItem.name} -TokenChart.in`
          if (globalConfigStore.value.saveListState) {
            console.warn('back from detail, save list state')
            globalConfigStore.value.saveListState = false
            return
          }

          const updateParams = {
            or: undefined,
            sortType: undefined,
            sortBy: undefined,
            channelType: MainNavItem.value,
            page: 1,
            size: undefined,
            disablePaginate: false,
            ...setChannelFilter(
              MainNavItem.value,
              globalConfigStore.value.DataListParams.timeInterval!
            )
          }
          if (!globalConfigStore.value.routeInitMark) {
            updateParams.chains = []
            updateParams.dexs = []
            updateParams.categories = []
          }

          Object.assign(globalConfigStore.value.DataListParams, updateParams)
          if (globalConfigStore.value.DataListParams.channelType !== 6) {
            delete urlParams.chains
            delete urlParams.dexs
          }
        } else {
          globalConfigStore.value.currentExpand = 'left'
          resetDetailLoading()
          embededIsStretch.value = false
          // network
          const networks = await networkHook.getNetByNames(
            ((route.params.network || '') as string).split(',')
          )
          // Set title
          if (networks.length) {
            seoMetaInfo.value.title = seoMetaInfo.value.ogTitle = `${networks
              .map(e => e.description || e.shortName)
              .join('&')} -TokenChart.in`
          }
          if (globalConfigStore.value.saveListState) {
            console.warn('back from detail, save list state')
            globalConfigStore.value.saveListState = false
            return
          }
          if (globalConfigStore.value.DataListParams.chains?.join(',') !== route.params.network) {
            Object.assign(globalConfigStore.value.DataListParams, {
              channelType: 0,
              dex: [],
              page: 1,
              chains:
                route.params.network === 'all' ? [] : (route.params.network as string).split(',')
            })
          } else {
            Object.assign(globalConfigStore.value.DataListParams, {
              channelType: 0,
              dex: []
            })
          }
        }
      } else {
        globalConfigStore.value.currentExpand = 'left'
        resetDetailLoading()
        embededIsStretch.value = false

        // home page
        // set title
        seoMetaInfo.value = {
          title: 'TokenChart.in',
          ogTitle: 'TokenChart.in',
          description:
            'A one-stop gateway of Defi provides real-time price charts and trading data analysis across multi-chains and Dexs.',
          ogDescription:
            'A one-stop gateway of Defi provides real-time price charts and trading data analysis across multi-chains and Dexs.',
          twitterCard: 'summary'
        }
        if (globalConfigStore.value.saveListState) {
          console.warn('back from detail, save list state')
          globalConfigStore.value.saveListState = false
          return
        }

        const updateParams = {
          chains: [],
          dexs: [],
          or: undefined,
          sortType: undefined,
          sortBy: undefined,
          channelType: 4,
          page: 1,
          size: undefined,
          disablePaginate: false,
          ...setChannelFilter(4, globalConfigStore.value.DataListParams.timeInterval as string)
        }
        Object.assign(globalConfigStore.value.DataListParams, updateParams)
      }

      console.log('pc index', route.params, globalConfigStore.value.currentExpand)
      useSeoMeta({
        title: () => seoMetaInfo.value.title,
        ogTitle: () => seoMetaInfo.value.ogTitle,
        description: () => seoMetaInfo.value.description,
        ogDescription: () => seoMetaInfo.value.ogDescription,
        twitterCard: () => seoMetaInfo.value.twitterCard
      })
    }

    const leftClass = computed(() =>
      globalConfigStore.value.currentExpand === 'left' ? 'panelExpand' : 'leftPanelStatic'
    )
    const centerClass = computed(() =>
      globalConfigStore.value.currentExpand === 'center' ? 'flex-1' : 'w-0'
    )
    const rightClass = computed(() =>
      globalConfigStore.value.currentExpand === 'right' ? 'panelExpand' : `rightPanelStatic`
    )

    pageInit()

    watch(() => route.params, pageInit)

    if (process.client) {
      watch(
        () => globalConfigStore.value,
        (current, old) => {
          if (!current.DataListParams.size) {
            globalConfigStore.value.DataListParams.size = globalConfigStore.value.defaultPageSize
            console.log('page set size', globalConfigStore.value.DataListParams.size)
          }
          // sync to url
          // if (current.DataListParams.categories?.length) {
          //   urlParams.c = current.DataListParams.categories?.join(',')
          // } else {
          //   delete urlParams.c
          // }

          if (current.DataListParams.channelType === 6) {
            if (current.DataListParams.chains?.length) {
              urlParams.chains = current.DataListParams.chains.join(',')
            } else {
              delete urlParams.chains
            }
            if (current.DataListParams.dexs?.length) {
              urlParams.dexs = current.DataListParams.dexs.join(',')
            } else {
              delete urlParams.dexs
            }
          }

          switch (current.currentExpand) {
            case 'right':
              currentPairMarking.value = undefined
              if (old.currentExpand === 'center') {
                router.replace(`/${window.location.search}`)
              }
              break
            default:
          }
        },
        {
          deep: true
        }
      )
    }

    globalConfigStore.value.routeInitMark = false

    const isLargeScreen = useMediaQuery('(min-width: 1024px)')
    if (process.client) {
      watch(
        () => isLargeScreen.value,
        () => {
          LardgeScreen.value = isLargeScreen.value
        },
        {
          immediate: true
        }
      )
    }

    return {
      leftClass,
      centerClass,
      rightClass,
      globalConfigStore,
      LardgeScreen,
      route
    }
  },
  render() {
    return (
      <div
        class={
          'relative homePage' +
          (this.route.query.embed === '1' && this.route.query.info === '0'
            ? ' hideRightPannel'
            : '')
        }
      >
        <div class="lg:flex lg:h-full">
          {this.route.query.embed != '1' ? (
            <DataView class={`${pannelClass} ${this.leftClass}`} />
          ) : null}
          {this.globalConfigStore.currentExpand === 'center' && (
            <DataDetail class={`${pannelClass} ${this.centerClass} <lg:hidden`} />
          )}
        </div>
        {!this.LardgeScreen || this.route.query.embed !== '1' || this.route.query.info === '1' ? (
          <ExtentionBar
            class={`!absolute right-0 top-0 bottom-0 ${pannelClass} ${this.rightClass}`}
          />
        ) : null}
      </div>
    )
  }
})

export default LandingPage
