import Search from '@/blocks/Search'

export default defineComponent({
  name: 'MobileSearch',
  setup() {
    const seoMetaInfo = useSeoMetaInfo()
    // Set title
    seoMetaInfo.value.title = seoMetaInfo.value.ogTitle = `Search -TokenChart.in`
  },
  render() {
    return <Search />
  }
})
