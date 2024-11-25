import AlertsList from './components/AlertsList'
import Empty from './components/Empty'
import SyncLink from '@/components/SyncLink'

export const FunctionKey = 'alerts-data'

export type alertsListItem = {
  id?: string
  pairId: string
  status: 0 | 1
  initPrice: number
  alertType: number
  alertValue?: number
  updateTime?: number
}

export default defineComponent({
  name: 'Alerts',
  setup() {
    const globalConfigStore = useGlobalConfigStore()
    const CustomData = useCustomDataSync(FunctionKey)

    const handleEdit = (item: { id: string } & Record<string, any>) => {
      if (item.id) {
        CustomData.update({
          id: item.id,
          pairId: item.pairId,
          status: item.status,
          alertType: item.alertType,
          alertValue: item.alertValue
        })
      }
    }

    const handleDelete = (item: { id: string }) => {
      if (item.id) {
        CustomData.remove(item)
      }
    }

    return {
      globalConfigStore,
      CustomData,
      handleEdit,
      handleDelete
    }
  },
  render() {
    return (
      <div class="flex flex-col h-full relative">
        <div class="border-color-border flex border-b-1 h-16 items-center overflow-hidden <lg:hidden">
          <strong class="flex-1 mx-3 text-color4">Alerts</strong>
        </div>
        <div class="flex-1 overflow-hidden relative">
          {this.CustomData.list.value?.length ? (
            <AlertsList
              list={this.CustomData.list.value}
              onEdit={this.handleEdit}
              onDelete={this.handleDelete}
            />
          ) : (
            <Empty />
          )}
        </div>
        {this.globalConfigStore.currentExpand !== 'center' && <SyncLink />}
      </div>
    )
  }
})
