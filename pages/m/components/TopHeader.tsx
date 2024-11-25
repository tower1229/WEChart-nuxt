import { UDrawer, USwitch, UBadge } from '@/uComponents'
import { FunctionKey } from '@/blocks/Alerts/index'
import ChainNav from '@/blocks/ChainNav/index'
import { socialList } from '@/blocks/PairCaroucel/index'
import Overlap from '@/components/Overlap'

const iconWrapClass = 'w-5 h-5 leading-0 mx-2'
const menuIconClass = 'w-full h-full align-top noFillSvg'

export default defineComponent({
  name: 'TopHeader',
  props: {
    fixed: {
      type: Boolean
    },
    title: {
      type: String,
      default: ''
    }
  },
  async setup(props, ctx) {
    const globalConfigStore = useGlobalConfigStore()
    const showMenu = useTopHeaderShowMenu()
    const router = useRouter()
    const route = useRoute()
    const networkHook = useNetwork()
    const alertsListStore = useCustomDataSync(FunctionKey)
    const alertActiveLength = computed(
      () => alertsListStore.list.value?.filter(e => e.status === 1).length || 0
    )

    const menuList = computed(() => [
      {
        title: 'Home',
        icon: () => <nuxt-icon name="outlined/home" class={menuIconClass} filled />,
        action() {
          router.push('/')
          showMenu.value = false
        }
      },
      {
        title: 'Notebook',
        icon: () => <nuxt-icon name="outlined/pen" class={menuIconClass} />,
        action() {
          if (route.path !== '/notebook') {
            router.push('/notebook')
          }
          showMenu.value = false
        }
      },
      {
        title: 'Alerts',
        icon: () => <nuxt-icon name="outlined/notification" class={menuIconClass} />,
        action() {
          if (route.path !== '/alerts') {
            router.push('/alerts')
          }
          showMenu.value = false
        }
      },
      {
        title: globalConfigStore.value.theme,
        icon: () =>
          globalConfigStore.value.theme === 'dark' ? (
            <nuxt-icon name="outlined/theme-light" class={menuIconClass} />
          ) : (
            <nuxt-icon name="outlined/theme-dark" class={menuIconClass} />
          ),
        suffix() {
          return (
            <USwitch
              value={isLightTheme.value}
              onUpdateValue={(value: boolean) => useSwitchTheme()}
            />
          )
        }
      }
    ])

    const isLightTheme = computed(() => globalConfigStore.value.theme === 'light')

    const handleSearch = () => {
      router.push('/search')
    }

    const showChains = ref(false)

    const currentChains = computed(() => {
      const networks = networkHook.getNetByNamesAsync(
        globalConfigStore.value.DataListParams.chains || []
      )
      if (globalConfigStore.value.DataListParams.channelType === 0) {
        return networks.map(item => {
          return {
            label: (item.name || '').indexOf(' ') > 1 ? item.chainName?.toUpperCase() : item.name,
            value: item.chainName,
            icon: item.logo,
            logoStyle: item.logoStyle
          }
        })
      } else {
        return []
      }
    })

    const handleHome = () => {
      router.push(`/`)
    }

    const headTitle = ref('')
    const headExtention = ref<any>()

    return {
      showMenu,
      menuList,
      isLightTheme,
      handleSearch,
      alertActiveLength,
      socialList,
      showChains,
      currentChains,
      handleHome,
      globalConfigStore,
      headTitle,
      headExtention
    }
  },
  render() {
    // return this.globalConfigStore.currentExpand === 'left' ? (
    return (
      <div
        class={`bg-color-body border-color-border flex border-b-1 h-14 px-2 z-20 items-center lg:hidden ${
          this.fixed ? 'sticky top-0' : 'relative'
        }`}
      >
        {!this.headTitle && (
          <img
            src="/logo/logo.png"
            class="h-6 mr-2 ml-2 w-6"
            alt="logo"
            onClick={this.handleHome}
          />
        )}
        {this.headTitle && <div class="font-bold text-lg text-color1">{this.headTitle}</div>}
        <div class="flex-1 mx-2"></div>
        {!this.headTitle &&
          this.socialList.map(item => (
            <nuxt-icon
              name={item.icon}
              class={iconWrapClass + ' text-[#37A3E8]'}
              title={item.title}
              onClick={() => item.link && clientOpen(item.link)}
            />
          ))}
        {typeof this.$slots.extention === 'function' ? this.$slots.extention() : null}
        <div class={iconWrapClass} onClick={this.handleSearch}>
          <nuxt-icon name="outlined/search" class="h-full w-full" filled />
        </div>
        <div class={iconWrapClass} onClick={() => (this.showMenu = !this.showMenu)}>
          <nuxt-icon name="outlined/function" class="h-full w-full" filled />
        </div>
        {!this.headTitle && (
          <div
            class="bg-primary-bg rounded cursor-pointer flex text-primary ml-2 py-1 px-1.5 items-center"
            onClick={() => (this.showChains = !this.showChains)}
          >
            <nuxt-icon name="outlined/menu-close" class="h-5 w-5" />
            {this.currentChains.length ? (
              <>
                <Overlap
                  nodes={this.currentChains}
                  class={'rounded-full overflow-hidden h-4 w-4 mr-0.5'}
                />
                <span>{this.currentChains[0]?.label}</span>
              </>
            ) : (
              'Networks'
            )}
          </div>
        )}
        {/* menu Drawer */}
        <UDrawer
          v-model:show={this.showMenu}
          placement="right"
          showMask="transparent"
          style={{
            background: this.isLightTheme ? '#fff' : '#131313',
            boxShadow: '0px 0px 5px rgba(0, 0, 0, 0.5)'
          }}
          width={200}
        >
          <div class="p-4 text-color1">
            <ul>
              {this.menuList.map(item => (
                <li
                  class="flex mt-2 p-2 items-center hover:text-primary"
                  onClick={() => typeof item.action === 'function' && item.action()}
                >
                  <div class="h-5 w-5">{item.icon()}</div>
                  <div class="flex-1 mx-2 truncate capitalize">{item.title}</div>
                  {/* alert */}
                  {item.title === 'Alerts' && this.alertActiveLength ? (
                    <UBadge value={this.alertActiveLength} />
                  ) : null}
                  {typeof item.suffix === 'function' && item.suffix()}
                </li>
              ))}
            </ul>
          </div>
        </UDrawer>
        {/* chains Drawer */}
        <UDrawer
          v-model:show={this.showChains}
          placement="right"
          showMask="transparent"
          style={{
            background: this.isLightTheme ? '#fff' : '#131313',
            boxShadow: '0px 0px 5px rgba(0, 0, 0, 0.5)'
          }}
          width={200}
        >
          <ChainNav embeded class="h-full w-auto" onClose={() => (this.showChains = false)} />
        </UDrawer>
      </div>
    )
    // ) : null
  }
})
