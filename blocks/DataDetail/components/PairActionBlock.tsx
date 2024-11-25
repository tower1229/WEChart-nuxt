import AddToAlertsList from '@/components/AddToAlertsList'
import AddToWatchList from '@/components/AddToWatchList'
import PairCalculator from '@/components/PairCalculator'
import PairShare from '@/components/PairShare'

const iconClass = 'w-5 h-5 align-middle -mt-[2px] <lg:w-6 <lg:h-6'

export default defineComponent({
  name: 'PairActionBlock',
  props: {
    pairId: {
      type: String
    }
  },
  setup(props, ctx) {
    const globalConfigStore = useGlobalConfigStore()
    const pairDetail = usePairDetail()

    const dataList = computed(() =>
      pairDetail.value?.id && pairDetail.value?.pairReportIM
        ? [
            {
              content: (
                <AddToWatchList
                  class="inline-block"
                  pairId={pairDetail.value?.id}
                  iconClass={`${iconClass} text-primary`}
                />
              )
            },
            {
              content: (
                <AddToAlertsList
                  class="inline-block"
                  pairId={pairDetail.value?.id}
                  initPrice={pairDetail.value?.pairReportIM.priceW0USD || 0}
                  iconClass={iconClass}
                />
              )
            },
            {
              content: (
                <PairCalculator
                  class="inline-block"
                  pairDetailData={pairDetail.value}
                  iconClass={iconClass}
                />
              )
            },
            {
              content: (
                <PairShare
                  class="inline-block"
                  pairDetailData={pairDetail.value}
                  iconClass={iconClass}
                />
              )
            }
          ]
        : []
    )

    return {
      dataList,
      globalConfigStore
    }
  },
  render() {
    return (
      <div class="flex my-2 mx-1 text-color2 items-center">
        {this.dataList.map(item => (
          <div
            class={
              'rounded cursor-pointer flex-1 h-8 mx-1 text-center leading-8 <lg:h-10 <lg:leading-10 hover:text-color1 first:border-0 ' +
              (this.globalConfigStore.theme === 'dark' ? 'bg-bg3' : 'bg-color-body')
            }
          >
            {item.content}
          </div>
        ))}
      </div>
    )
  }
})
