import watchlistIco from '@/assets/watchlist.png'
import { setChannelFilter } from '@/blocks/DataView/MainHeader'
import { MultiSelectorOptionType } from '@/components/MultiSelector'
import Overlap from '@/components/Overlap'

export default defineComponent({
  name: 'ChainNav',
  emits: ['close'],
  props: {
    embeded: {
      type: Boolean
    }
  },
  setup(props, ctx) {
    const networkHook = useNetwork()
    const globalConfigStore = useGlobalConfigStore()
    const router = useRouter()
    const isOpen = ref(false)
    networkHook.get()
    const netHookList = useNetHookList()
    const networksOptions = computed<MultiSelectorOptionType[]>(() => [
      {
        label: 'Watchlist',
        value: 7,
        icon: watchlistIco
      },
      ...netHookList.value.map(item => {
        return {
          label: item.name as string,
          value: item.chainName,
          icon: item.logo,
          logoStyle: item.logoStyle
        }
      })
    ])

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
          `/${chains?.length ? chains.join(',').toLowerCase() : 'all'}${
            dexs.length ? '/dex/' + dexs.join(',').toLowerCase() : ''
          }${window.location.search}`
        )
      }
    }

    const handleChainNavClick = (item: MultiSelectorOptionType) => {
      if (typeof item.value === 'number') {
        handleMainNavClick({
          name: item.label
        })
      } else {
        const updateParams = {
          chains: [],
          dexs: [],
          or: undefined,
          sortType: undefined,
          sortBy: undefined,
          channelType: 0,
          page: 1,
          size: 50,
          disablePaginate: false,
          ...setChannelFilter(2, globalConfigStore.value.DataListParams.timeInterval as string)
        }
        Object.assign(globalConfigStore.value.DataListParams, updateParams)
        setTimeout(() => {
          routeWithChainsAndDexs([((item.value || item.label) as string).toLowerCase()], [])
        }, 0)
      }
      ctx.emit('close')
    }

    return {
      isOpen,
      networksOptions,
      handleChainNavClick,
      globalConfigStore
    }
  },
  render() {
    const cellClass = 'rounded cursor-pointer h-8 flex items-center mb-1'
    const iconClass = 'w-6 h-6'
    const isActive = (item: MultiSelectorOptionType) => {
      if (typeof item.value === 'number') {
        return this.globalConfigStore.DataListParams.channelType === item.value
      } else {
        return (
          this.globalConfigStore.DataListParams.channelType === 0 &&
          this.globalConfigStore.DataListParams.chains?.includes(
            ((item.value || item.label) as string).toLowerCase()
          )
        )
      }
    }

    return (
      <div
        class={
          'flex flex-col w-11 z-99 relative select-none' +
          (this.embeded ? ' ' : ' <lg:hidden ') +
          (this.$attrs.class || '')
        }
      >
        <div
          class={
            'absolute left-0 top-0 h-full flex flex-col border-r-1 border-color-border' +
            (this.embeded ? ' w-full' : this.isOpen ? ' w-52 bg-color-body' : ' w-11')
          }
        >
          {/* toggle */}
          {
            <div
              class={
                cellClass + (this.embeded ? '  !h-14 mb-0' : ' !h-10') + ' pl-2.5 hover:text-color1'
              }
              onClick={() => {
                this.isOpen = !this.isOpen
                this.$emit('close')
              }}
            >
              {this.isOpen ? (
                <nuxt-icon name="outlined/menu-close" class={iconClass} />
              ) : (
                <nuxt-icon name="outlined/menu-open" class={iconClass} />
              )}
            </div>
          }
          {/* list */}
          <ul class="border-color-border border-t-1 flex-1 p-1 overflow-y-auto hide-scroll">
            {this.networksOptions.map(item => (
              <li
                class={
                  cellClass +
                  ' hover:bg-color-hover' +
                  (this.embeded || this.isOpen ? ' px-1.5' : ' justify-center') +
                  (isActive(item) ? ' bg-color-hover' : '')
                }
                title={item.label}
                onClick={() => !isActive(item) && this.handleChainNavClick(item)}
              >
                <Overlap
                  localIcon={item.label === 'Watchlist'}
                  nodes={[item]}
                  class={'rounded-full overflow-hidden ' + iconClass}
                />
                {this.embeded || this.isOpen ? (
                  <strong class="text-sm ml-3 text-color1 truncate">{item.label}</strong>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      </div>
    )
  }
})
