import type { InputGroupLabelProps } from 'naive-ui'
import { NInputGroupLabel } from 'naive-ui'

export type UInputGroupLabelPropsType = InputGroupLabelProps

const UInputGroupLabel = defineComponent({
  name: 'UInputGroupLabel',
  extends: NInputGroupLabel,
  setup(props, ctx) {
    return () => <NInputGroupLabel {...props} v-slots={ctx.slots} />
  }
})

export default UInputGroupLabel
