import { useClipboard } from '@vueuse/core'

import { UTooltip } from '@/uComponents'

export default defineComponent({
  props: {
    content: {
      type: String,
      required: true
    }
  },
  setup() {
    const showTooltipRef = ref<boolean>(false)
    return {
      showTooltipRef
    }
  },
  render() {
    const { copy } = useClipboard()

    return (
      <span
        class="u-address__copy"
        onClick={e => {
          e.stopPropagation()
          copy(this.content || '').then(() => (this.showTooltipRef = true))
        }}
        onMouseleave={e => {
          e.stopPropagation()
          this.showTooltipRef = false
        }}
      >
        <UTooltip show={this.showTooltipRef}>
          {{
            trigger: () => <nuxt-icon name="outlined/copy" class="mt-3px w-4 u-address__icon" />,
            default: () => 'Copied!'
          }}
        </UTooltip>
      </span>
    )
  }
})
