import { NUpload } from 'naive-ui'

const UUpload = defineComponent({
  name: 'UUpload',
  extends: NUpload,
  setup(props, ctx) {
    return () => <NUpload {...props} v-slots={ctx.slots} />
  }
})

export default UUpload
