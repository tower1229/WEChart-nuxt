import style from './HeaderTagFilter.module.css'

export default defineComponent({
  name: 'HeaderTopFilter',
  props: {
    value: {
      type: String
    }
  },
  setup(props, ctx) {
    const globalConfigStore = useGlobalConfigStore()
    const tagData = ref([
      {
        name: 'Top10',
        value: 10
      },
      {
        name: 'Top50',
        value: 50
      },
      {
        name: 'Top100',
        value: 100
      }
    ])

    const currentIndex = ref<number | undefined>()

    // set query filter
    watch(
      () => currentIndex.value,
      () => {
        if (globalConfigStore.value.DataListParams) {
          if (currentIndex.value !== undefined) {
            globalConfigStore.value.DataListParams.size = tagData.value[currentIndex.value].value
            console.log('header top set size 1', globalConfigStore.value.DataListParams.size)
            globalConfigStore.value.DataListParams.page = 1
          } else {
            globalConfigStore.value.DataListParams.size = globalConfigStore.value.defaultPageSize
            console.log('header top set size 2', globalConfigStore.value.DataListParams.size)
          }

          globalConfigStore.value.DataListParams.disablePaginate = currentIndex.value !== undefined
        }
      }
    )

    return {
      currentIndex,
      tagData
    }
  },
  render() {
    return (
      <ul class="flex items-center">
        {this.tagData.map((item, index: number) => (
          <li
            class={[style.subNavItem, `${this.currentIndex === index ? style.subNavItemCur : ''}`]}
            onClick={() => (this.currentIndex = this.currentIndex === index ? undefined : index)}
          >
            {item.name}
          </li>
        ))}
      </ul>
    )
  }
})
