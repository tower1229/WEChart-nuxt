import { useClipboard } from '@vueuse/core'

import { UTooltip } from '@/uComponents'
import { validateDiscordUsername } from '@/utils/valid'

export default defineComponent({
  name: 'SocialIcon',
  props: {
    icon: {
      type: String,
      required: true
    },
    address: {
      type: String,
      default: () => ''
    },
    disable: {
      type: Boolean,
      default: () => false
    }
  },
  setup(props) {
    const showTooltipRef = ref<boolean>(false)

    const asyncComponent = function (type: string) {
      return (
        {
          website: <nuxt-icon name="filled/website" class={`w-full h-full`} />,
          medium: <nuxt-icon name="filled/medium" class={`w-full h-full`} />,
          discord: <nuxt-icon name="filled/discord" class={`w-full h-full`} />,
          instagram: <nuxt-icon name="filled/instagram" class={`w-full h-full`} />,
          facebook: <nuxt-icon name="filled/facebook" class={`w-full h-full`} />,
          telegram: <nuxt-icon name="filled/telegram" class={`w-full h-full`} />,
          bitcointalk: <nuxt-icon name="filled/bitcointalk" class={`w-full h-full`} />,
          twitter: <nuxt-icon name="filled/twitter" class={`w-full h-full`} />,
          email: <nuxt-icon name="filled/email" class={`w-full h-full`} />,
          youtube: <nuxt-icon name="filled/youtube" class={`w-full h-full`} />,
          reddit: <nuxt-icon name="filled/reddit" class={`w-full h-full`} />,
          github: <nuxt-icon name="filled/github" class={`w-full h-full`} />
        }[type] || <nuxt-icon name="filled/website" class={`w-full h-full`} />
      )
    }

    return {
      showTooltipRef,
      asyncComponent
    }
  },
  render() {
    const { copy } = useClipboard()

    return (
      <div title={this.address || this.icon}>
        {this.address ? (
          <>
            {this.icon === 'discord' && !!validateDiscordUsername(this.address) ? (
              <span
                onClick={e => {
                  e.stopPropagation()
                  copy(this.address).then(() => (this.showTooltipRef = true))
                }}
                onMouseleave={e => {
                  e.stopPropagation()
                  this.showTooltipRef = false
                }}
              >
                <UTooltip show={this.showTooltipRef}>
                  {{
                    trigger: () => this.asyncComponent(this.icon),
                    default: () => 'Copied!'
                  }}
                </UTooltip>
              </span>
            ) : (
              <a href={`${this.icon === 'email' ? 'mailto:' : ''}${this.address}`} target="_blank">
                {this.asyncComponent(this.icon)}
              </a>
            )}
          </>
        ) : (
          this.asyncComponent(this.icon)
        )}
      </div>
    )
  }
})
