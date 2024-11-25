import Alerts from '@/blocks/Alerts'

export default defineComponent({
  name: 'MobileAlerts',
  setup() {
    const seoMetaInfo = useSeoMetaInfo()
    // Set title
    seoMetaInfo.value.title = seoMetaInfo.value.ogTitle = `Alerts -TokenChart.in`
  },
  render() {
    return <Alerts />
  }
})
