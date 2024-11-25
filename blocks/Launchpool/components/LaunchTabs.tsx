import style from '@/blocks/DataView/components/HeaderTagFilter.module.css'

export default defineComponent({
  name: 'LaunchTabs',
  props: {
    current: {
      type: Number,
      default: 1
    }
  },
  emits: ['change'],
  setup(props, ctx) {
    const optionsData = ref([
      {
        label: 'Fair Launch',
        value: 1
      },
      {
        label: 'Sale Launch',
        value: 2
      }
    ])

    return {
      optionsData
    }
  },
  render() {
    return (
      <div
        class={`flex px-3 items-center relative border-b-1 border-color-border globalHoverShowList h-10`}
      >
        <div class="h-full flex-1 overflow-hidden">
          <ul class="h-full text-xs pt-2.5  whitespace-nowrap overflow-x-scroll overflow-y-hidden thin-scroll <lg:text-base">
            {this.optionsData.map(item => (
              <li
                class={[
                  style.subNavItem,
                  `${this.current === item.value ? style.subNavItemCur : ''}`
                ]}
                onClick={() => this.$emit('change', item.value,'statusTabs')}
              >
                {item.label}
                {item.icon}
              </li>
            ))}
          </ul>
        </div>
      </div>
    )
  }
})
