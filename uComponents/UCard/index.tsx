import type { CardProps } from 'naive-ui'
import { NCard } from 'naive-ui'

import './index.css'

export type UCardPropsType = CardProps

export const UCard = defineComponent({
  name: 'UCard',
  extends: NCard,
  setup(props, ctx) {
    return () => <NCard {...props} class="u-card" v-slots={ctx.slots} />
  }
})
