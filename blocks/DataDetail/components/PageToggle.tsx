type itemType = {
  label: string
  value: number
  icon: string
  disable?: boolean
}

export default defineComponent({
  name: 'PageToggle',
  emits: ['change'],
  props: {
    value: {
      type: Number
    }
  },
  setup(props, ctx) {
    const route = useRoute()
    const options = ref<itemType[]>([
      {
        label: 'Pool',
        value: 0,
        icon: 'outlined/pool',
        disable: route.query.embed === '1' && route.query.info !== '1'
      },
      {
        label: 'Chart',
        value: 1,
        icon: 'outlined/market'
      },
      {
        label: 'Trade',
        value: 2,
        icon: 'outlined/swap'
      }
    ])
    const handleClick = (item: itemType) => {
      ctx.emit('change', item.value)
    }

    return {
      options,
      handleClick
    }
  },
  render() {
    return (
      <div class="rounded flex text-centerlg:hidden gap-1 justify-between <lg:right-0 <lg:bottom-0 <lg:left-0 <lg:z-99 <lg:fixed">
        {this.options.map(item =>
          item.disable ? null : (
            <div
              class={
                'h-14 items-center flex-1 cursor-pointer  flex justify-center hover:bg-primary-bg hover:font-700 text-base  bg-bg3 text-color4' +
                (item.value === this.value ? ' text-primary bg-primary-bg' : '')
              }
              onClick={() => this.handleClick(item)}
            >
              <nuxt-icon name={item.icon} class={`mr-1 h-5 w-5 `} />
              {item.label}
            </div>
          )
        )}
      </div>
    )
  }
})
