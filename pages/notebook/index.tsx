import Notebook from '@/blocks/Notebook'

export default defineComponent({
  name: 'MobileNotebook',
  setup() {
    const seoMetaInfo = useSeoMetaInfo()
    // Set title
    seoMetaInfo.value.title = seoMetaInfo.value.ogTitle = `Notebook -TokenChart.in`
  },
  render() {
    return <Notebook />
  }
})
