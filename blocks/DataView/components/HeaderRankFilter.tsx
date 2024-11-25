import style from './HeaderTagFilter.module.css'
import { timeRangeToSocketMap } from '@/utils/trading'

export default defineComponent({
  name: 'HeaderRankFilter',
  props: {
    value: {
      type: Number
    }
  },
  setup(props, ctx) {
    const globalConfigStore = useGlobalConfigStore()

    const tagData = computed(() =>
      globalConfigStore.value.DataListParams?.timeInterval
        ? [
            {
              name: 'Volume',
              value: `pairReportIM.${timeRangeToSocketMap(
                globalConfigStore.value.DataListParams.timeInterval
              )}.volume.total`
            },
            {
              name: 'Txns',
              value: `pairReportIM.${timeRangeToSocketMap(
                globalConfigStore.value.DataListParams.timeInterval
              )}.txns.total`
            }
          ]
        : []
    )

    return {
      tagData,
      globalConfigStore
    }
  },
  render() {
    const handleClick = (item: any) => {
      if (this.globalConfigStore.DataListParams) {
        this.globalConfigStore.DataListParams.rankBy = item.value
      }
    }

    return (
      <ul class="flex items-center">
        {this.tagData.map(item => (
          <li
            class={[
              style.subNavItem,
              `${
                this.globalConfigStore.DataListParams &&
                this.globalConfigStore.DataListParams.rankBy === item.value
                  ? style.subNavItemCur
                  : ''
              }`
            ]}
            onClick={() => handleClick(item)}
          >
            {item.name}
          </li>
        ))}
      </ul>
    )
  }
})
