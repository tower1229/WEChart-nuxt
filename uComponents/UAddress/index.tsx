import { useClipboard } from '@vueuse/core'
import { utils } from 'ethers'
import { NTooltip } from 'naive-ui'
//
import './address.css'
export function shortenAddress(address: string, prefixLength = 4, suffixLength = 4): string {
  return `${address.substring(0, prefixLength + 2)}...${address.substring(
    address.length - suffixLength
  )}`
}
const { copy } = useClipboard()

export const UAddressProps = {
  prefixLength: {
    type: Number,
    default: 8
  },
  suffixLength: {
    type: Number,
    default: 10
  },
  autoSlice: {
    type: Boolean,
    default: true
  },
  address: {
    type: String,
    required: true
  },
  type: {
    type: String as PropType<'tx' | 'address'>,
    default: 'tx'
  },
  blockchainExplorerUrl: {
    type: String
  }
} as const

export const UAddress = defineComponent({
  name: 'UAddress',
  props: UAddressProps,
  setup(props, { attrs }) {
    const showTooltipRef = ref<boolean>(false)

    const { address, autoSlice } = toRefs(props)

    return () => {
      let addressVal = ''
      try {
        addressVal = utils.getAddress(address.value)
      } catch (e) {
        addressVal = address.value
      }

      return (
        <div class="u-address">
          <span class="u-address__text">
            {autoSlice.value ? shortenAddress(addressVal) : addressVal}
          </span>

          <span
            class="u-address__icon"
            onClick={e => {
              e.stopPropagation()
              copy(addressVal).then(() => (showTooltipRef.value = true))
            }}
            onMouseleave={e => {
              e.stopPropagation()
              showTooltipRef.value = false
            }}
          >
            <NTooltip
              show={showTooltipRef.value}
              v-slots={{
                trigger: () => <nuxt-icon name="outlined/copy" class="h-4 w-4" />,
                default: () => 'Copied!'
              }}
            ></NTooltip>
          </span>

          {props.blockchainExplorerUrl && (
            <a
              class="u-address__icon"
              target="_blank"
              href={`${props.blockchainExplorerUrl.replace(/\/$/, '')}/${addressVal}`}
            >
              <nuxt-icon name="outlined/share" class="h-4 w-4" />
            </a>
          )}
        </div>
      )
    }
  }
})
