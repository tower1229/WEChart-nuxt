export default defineComponent({
  name: 'WatchListEmpty',
  props: {
    text: {
      type: String,
      default: 'Get started to track your portfolio'
    }
  },
  setup() {
    return {}
  },
  render() {
    return (
      <div class="text-center py-15 leading-6">
        <nuxt-icon name="outlined/portfolio" class="h-6 mb-2 w-6" />
        <p>{this.text}</p>
      </div>
    )
  }
})
