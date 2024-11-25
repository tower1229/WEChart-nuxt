import DataList from './DataList'
import MainFooter from './MainFooter'
import MainHeader from './MainHeader'
import Launchpool from '@/blocks/Launchpool'
import WatchList from '@/blocks/WatchList'

export default defineComponent({
  name: 'DataView',
  setup(props, ctx) {
    const globalConfigStore = useGlobalConfigStore()

    return {
      globalConfigStore
    }
  },
  render() {
    return (
      <div class="lg:flex lg:flex-col <lg:pb-12">
        <MainHeader />
        {this.globalConfigStore.DataListParams.channelType === 7 ? (
          <WatchList class="flex-1" />
        ) : this.globalConfigStore.DataListParams.channelType === 9 ? (
          <Launchpool class="flex-1" />
        ) : (
          <DataList class="flex-1" />
        )}
        <MainFooter class="<lg:bg-color-body <lg:right-0 <lg:bottom-0 <lg:left-0 <lg:z-10 <lg:fixed" />
      </div>
    )
  }
})
