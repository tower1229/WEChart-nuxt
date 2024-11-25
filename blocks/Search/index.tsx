import { UInput } from '@/uComponents'

import HotSearch from './components/HotSearch'
import SearchList from './components/SearchList'

export default defineComponent({
  name: 'Search',
  props: {
    embedMode: {
      type: Boolean
    }
  },
  emits: ['change', 'cancel'],
  setup() {
    const embededIsStretch = useEmbededIsStretch()
    const globalConfigStore = useGlobalConfigStore()
    const inputValue = ref()
    const LardgeScreen = useLardgeScreen()
    const triggerDetailHide = () => {
      embededIsStretch.value = false
    }

    const ClassStatic = {
      layout: 'lg:flex lg:flex-col lg:h-full',
      cont: 'lg:flex-1'
    }

    const isExpand = computed(() => globalConfigStore.value.currentExpand === 'right')

    return {
      inputValue,
      globalConfigStore,
      triggerDetailHide,
      ClassStatic,
      isExpand,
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
      <div class={`${this.ClassStatic.layout} relative overflow-hidden ${this.$attrs.class || ''}`}>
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
        <div class="border-color-border flex border-b-1 h-16 items-center overflow-hidden">
          <UInput
            class="flex-1 mx-3"
            style={{
              '--n-border': 0,
              '--n-border-focus': 0,
              '--n-box-shadow-focus': 'none',
              background: 'none'
            }}
            autofocus
            placeholder="Search by token、pair or address"
            value={this.inputValue}
            clearable={true}
            onUpdate:value={(value: string) => {
              this.inputValue = value
              this.triggerDetailHide()
            }}
            onKeyup={(e: any) => (e.key === 'Escape' ? (this.inputValue = '') : null)}
            onFocus={this.triggerDetailHide}
            v-slots={{
              suffix: () =>
                this.embedMode ? (
                  <span
                    class="cursor-pointer hover:text-primary"
                    onClick={() => this.$emit('cancel')}
                  >
                    Cancel
                  </span>
                ) : (
                  ''
                )
            }}
          />
        </div>
        <div class={`${this.ClassStatic.cont} relative overflow-hidden`}>
          {this.inputValue ? (
            <SearchList
              keywords={this.inputValue}
              onChange={this.embedMode ? (row: any) => this.$emit('change', row) : undefined}
            />
          ) : (
            <HotSearch
              onChange={this.embedMode ? (row: any) => this.$emit('change', row) : undefined}
            />
          )}
        </div>
      </div>
    )
  }
})
