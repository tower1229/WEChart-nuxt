import Editer from './components/Editer'
import List from './components/List'
import Loading from '@/components/Loading'
import SyncLink from '@/components/SyncLink'

export type NotebookType = {
  id?: number
  content: string
  updateTime?: number
}

export const FunctionKey = 'notebook-data'

export default defineComponent({
  name: 'Notebook',
  setup(props, ctx) {
    const globalConfigStore = useGlobalConfigStore()
    const isExpand = computed(() => globalConfigStore.value.currentExpand === 'right')
    const currentEdit = ref<NotebookType | null>(null)
    const CustomData = useCustomDataSync(FunctionKey)
    const LardgeScreen = useLardgeScreen()
    const dataList: Ref<NotebookType[] | undefined> = CustomData.list

    const handleClickEdit = () => {
      if (currentEdit.value) {
        cancelEdit()
      } else {
        createNew()
      }
    }

    const createNew = () => (currentEdit.value = { content: '' })
    const cancelEdit = () => (currentEdit.value = null)

    ctx.expose({
      currentEdit,
      handleClickEdit
    })

    return {
      globalConfigStore,
      isExpand,
      currentEdit,
      dataList,
      CustomData,
      handleClickEdit,
      cancelEdit,
      createNew,
      LardgeScreen
    }
  },
  render() {
    const handleToggle = () => {
      if (this.isExpand) {
        this.globalConfigStore.currentExpand = 'left'
      } else {
        this.globalConfigStore.currentExpand = 'right'
      }
    }
    const iconClass = 'h-5 p-0.5 w-5 hover:text-primary'

    return (
      <div class={`flex flex-col h-full relative`}>
        {/* loading */}
        {this.CustomData.loading.value && <Loading />}
        {this.LardgeScreen ? (
          <div
            class="cursor-pointer top-0 left-0 text-color1 absolute hover:text-primary"
            onClick={handleToggle}
          >
            {this.isExpand ? (
              <nuxt-icon name="outlined/reduce-right" class={iconClass} />
            ) : (
              <nuxt-icon name="outlined/expand" class={iconClass} />
            )}
          </div>
        ) : null}
        {this.LardgeScreen ? (
          <div class="border-color-border flex border-b-1 h-16 items-center overflow-hidden">
            <strong class="flex-1 mx-3 text-color4">Notebook</strong>
            <div
              class={`cursor-pointer px-3 leading-0 text-color3 hover:text-color1 ${
                this.currentEdit ? '!text-primary' : ''
              }`}
              onClick={() => this.handleClickEdit()}
            >
              <nuxt-icon name="outlined/edit" class="w-4" />
            </div>
          </div>
        ) : null}
        {this.currentEdit ? (
          <Editer
            data={this.currentEdit}
            onCreate={item => {
              this.CustomData.add(item)
              this.currentEdit = null
            }}
            onEdit={item => {
              this.CustomData.update(item)
              this.currentEdit = null
            }}
            onDelete={item => {
              this.CustomData.remove(item)
              this.currentEdit = null
            }}
            onCancel={() => this.cancelEdit()}
          />
        ) : (
          <>
            <div class="flex-1 overflow-y-auto">
              <div class="cursor-pointer flex text-primary text-xs p-3 select-none items-center hover:opacity-80">
                <div class={`flex items-center`} onClick={() => this.createNew()}>
                  <nuxt-icon name="outlined/plus" class="h-3 mr-1 w-3" />
                  Add new
                </div>
              </div>
              <List data={this.dataList} onEdit={item => (this.currentEdit = item)} />
            </div>
            {this.globalConfigStore.currentExpand !== 'center' && <SyncLink />}
          </>
        )}
      </div>
    )
  }
})
