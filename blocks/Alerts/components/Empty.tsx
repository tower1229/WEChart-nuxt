export default defineComponent({
  name: 'WatchListEmpty',
  setup() {
    return {}
  },
  render() {
    return (
      <div class="text-center py-15 leading-6">
        <nuxt-icon name="outlined/notification" class="h-6 mb-2 w-6" />
        <p>You haven't set any alerts yet</p>
        <p class="p-4 text-color3">
          To set price alerts for a pair,click the button
          <nuxt-icon name="outlined/notification" class="h-4 w-4 align-text-bottom" /> on the pair
          detail screen
        </p>
      </div>
    )
  }
})
