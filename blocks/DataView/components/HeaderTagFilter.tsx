import style from './HeaderTagFilter.module.css'
import { mainNavs, setChannelFilter } from '@/blocks/DataView/MainHeader'

export default defineComponent({
  name: 'HeaderTagFilter',
  props: {
    value: {
      type: String
    }
  },
  setup(props, ctx) {
    const route = useRoute()
    const router = useRouter()
    const globalConfigStore = useGlobalConfigStore()
    const categoryHook = useCategory()
    const list = useCategoryList()
    if (!list.value.length) {
      categoryHook.get()
    }

    const tagData = computed(() => [
      {
        name: 'All',
        value: undefined
      },
      ...categoryHook.list.value.map(item => {
        return {
          name: item,
          value: item
        }
      })
    ])

    const handleCat = (item: { name: string; value: any }) => {
      const MainNavItem =
        route.params.network && !Array.isArray(route.params.network)
          ? mainNavs.value.find(
              item => item.name.replaceAll(' ', '').toLowerCase() === route.params.network
            )
          : undefined
      if (MainNavItem) {
        if (item.value) {
          router.push(
            `/${MainNavItem.name.replaceAll(' ', '').toLowerCase()}/to/${item.name}${
              window.location.search
            }`
          )
        } else {
          router.push(
            `/${MainNavItem.name.replaceAll(' ', '').toLowerCase()}${window.location.search}`
          )
        }
      } else {
        console.warn('cannot find main nav')
      }
      // item.value
      //   ? (globalConfigStore.value.DataListParams.categories = [item.value])
      //   : (globalConfigStore.value.DataListParams.categories = [])
      // globalConfigStore.value.DataListParams.page = 1
    }

    return {
      tagData,
      globalConfigStore,
      handleCat
    }
  },
  render() {
    return (
      <ul class="flex items-center">
        {this.tagData.map(item => (
          <li
            class={[
              style.subNavItem,
              `${
                this.globalConfigStore.DataListParams &&
                ((!this.globalConfigStore.DataListParams.categories?.length && !item.value) ||
                (item.value &&
                  this.globalConfigStore.DataListParams.categories?.indexOf(item.value) !== -1)
                  ? style.subNavItemCur
                  : '')
              }`
            ]}
            onClick={() => this.handleCat(item)}
          >
            {item.name}
          </li>
        ))}
      </ul>
    )
  }
})
