import { useNetwork } from '@vueuse/core'

import Alerts from '@/blocks/Alerts'
import { FunctionKey } from '@/blocks/Alerts/index'
import EmbeddedBlock from '@/blocks/DataDetail/components/EmbeddedBlock'
import MultiChart from '@/blocks/MultiChart'
import Notebook from '@/blocks/Notebook'
import Search from '@/blocks/Search'
import { UBadge } from '@/uComponents'
//
import MobileDetailHeader from '@/pages/m/components/DetailHeader'

export default defineComponent({
  name: 'ExtentionBar',
  setup() {
    const globalConfigStore = useGlobalConfigStore()
    const currentExtention = useCurrentExtention()
    const embededIsStretch = useEmbededIsStretch()
    const LardgeScreen = useLardgeScreen()
    const NetworkState = useNetwork()
    const pairDetail = usePairDetail()
    const alertsListStore = useCustomDataSync(FunctionKey)
    const alertActiveLength = computed(
      () => alertsListStore.list.value?.filter(e => e.status === 1).length || 0
    )
    const route = useRoute()

    const iconClass = 'w-full h-full align-top'

    const componentsMap = computed<{
      [key: string]: any
    }>(() => {
      return {
        Search: {
          component: <Search />,
          icon: <nuxt-icon name="outlined/search" class={iconClass} />,
          action: () => {
            if (globalConfigStore.value.currentExpand === 'right') {
              globalConfigStore.value.currentExpand = 'left'
            }
          }
        },
        RocketOutlined: {
          icon: <nuxt-icon name="outlined/rocket" class={iconClass} />,
          action: () => {
            clientOpen(`${import.meta.env.VITE_LAUNCH_URL}`)
          }
        },
        Notebook: {
          component: <Notebook />,
          icon: <nuxt-icon name="outlined/pen" class={iconClass} />
        },
        MultiChart: {
          component: <MultiChart />,
          icon: <nuxt-icon name="outlined/multi" class={iconClass} />,
          action: () => {
            globalConfigStore.value.currentExpand = 'right'
          }
        },
        Alerts: {
          component: <Alerts />,
          icon: <nuxt-icon name="outlined/notification" class={iconClass} />,
          badge() {
            return (
              <UBadge
                value={alertActiveLength.value}
                class="transform -top-1 -right-1 scale-80 absolute"
              />
            )
          },
          action: () => {
            if (globalConfigStore.value.currentExpand === 'right') {
              globalConfigStore.value.currentExpand = 'left'
            }
          }
        },
        Theme: {
          icon:
            globalConfigStore.value.theme === 'dark' ? (
              <nuxt-icon name="outlined/theme-light" class={iconClass} />
            ) : (
              <nuxt-icon name="outlined/theme-dark" class={iconClass} />
            ),
          action: () => {
            useSwitchTheme()
          }
        }
      }
    })

    // share
    const shareTypes = [
      {
        title: 'twitter',
        icon: <nuxt-icon name="filled/twitter" class={iconClass} />,
        link: 'https://twitter.com/WEconomyNetwork'
      },
      {
        title: 'telegram',
        icon: <nuxt-icon name="filled/telegram" class={iconClass} />,
        link: 'https://t.me/WEconomyNetwork'
      },
      {
        title: 'discord',
        icon: <nuxt-icon name="filled/discord" class={iconClass} />,
        link: 'http://discord.gg/ujnRq3KGhQ'
      }
    ]

    const toggleExtention = (name: string) => {
      if (currentExtention.value !== name) {
        currentExtention.value = name
      }
      embededIsStretch.value = false
    }

    return {
      globalConfigStore,
      currentExtention,
      NetworkState,
      componentsMap,
      shareTypes,
      pairDetail,
      toggleExtention,
      embededIsStretch,
      LardgeScreen,
      route
    }
  },
  render() {
    return (
      <div class="border-color-border flex border-l-1">
        <div class="flex flex-col flex-1 overflow-hidden">
          <div class={`${this.embededIsStretch ? 'h-16' : 'flex-1'} overflow-hidden <lg:hidden`}>
            {this.currentExtention === 'Search' && <Search />}
            {this.currentExtention === 'Notebook' && <Notebook />}
            {this.currentExtention === 'MultiChart' && <MultiChart />}
            {this.currentExtention === 'Alerts' && <Alerts />}
          </div>
          {this.globalConfigStore.currentExpand === 'center' && (
            <>
              {!this.LardgeScreen && <MobileDetailHeader class="lg:hidden" />}
              <EmbeddedBlock />
            </>
          )}
        </div>
        {/* icons */}
        {this.route.query.embed != '1' ? (
          <div class="border-color-border flex flex-col border-l-1 w-11 <lg:hidden">
            <div class="flex-1 overflow-hidden">
              {this.componentsMap &&
                Object.keys(this.componentsMap).map((key: string) => (
                  <div
                    class={`relative rounded-sm cursor-pointer mx-auto h-8 my-3 text-center text-color3 leading-8  w-8 hover:bg-bg2 hover:text-color1 ${
                      this.currentExtention === key ? '!bg-primary-bg !text-primary' : ''
                    }`}
                    onClick={() => {
                      this.componentsMap[key].component && this.toggleExtention(key)
                      typeof this.componentsMap[key].action === 'function' &&
                        this.componentsMap[key].action()
                    }}
                  >
                    <div class={`h-5 w-5 inline-block align-middle -mt-[2px]`}>
                      {this.componentsMap[key].icon}
                    </div>
                    {this.componentsMap[key].badge && this.componentsMap[key].badge()}
                  </div>
                ))}
            </div>
            {/* links */}
            {this.shareTypes.map((item: any) => (
              <div
                class="rounded-sm cursor-pointer mx-auto h-8 my-2 text-center text-color3 leading-8  w-8 hover:bg-bg2 hover:text-color1"
                title={item.title}
                onClick={() =>
                  typeof item.action === 'function'
                    ? item.action()
                    : item.link
                    ? clientOpen(item.link)
                    : null
                }
              >
                <div class={`h-5 w-5 inline-block align-middle -mt-[2px]`}>{item.icon}</div>
              </div>
            ))}
            <div class={`h-10 text-center leading-10`}>
              <div class={`h-5 w-5 inline-block align-middle -mt-[2px]`}>
                {this.NetworkState.isOnline.value ? (
                  <nuxt-icon name="outlined/online" class="h-4 w-4" filled />
                ) : (
                  <nuxt-icon name="outlined/offline" class="h-4 w-4" />
                )}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    )
  }
})
