import {
  default as MultiSelector,
  MultiSelectorOptionType,
  MultiSelectorValueType
} from '@/components/MultiSelector'
import Overlap from '@/components/Overlap'

export default defineComponent({
  name: 'NetworkSelector',
  props: {
    value: {
      type: Array as PropType<MultiSelectorValueType[]>
    },
    options: {
      type: Array as PropType<MultiSelectorOptionType[]>
    },
    placehodler: {
      type: String,
      default: 'Networks'
    }
  },
  emits: ['change'],
  setup(props, ctx) {
    const networkHook = useNetwork()
    networkHook.get()
    const netHookList = useNetHookList()
    const networksOptions = computed<MultiSelectorOptionType[]>(() => [
      {
        label: 'All Networks',
        value: undefined
      },
      ...netHookList.value.map(item => {
        return {
          label: item.name as string,
          value: item.chainName,
          icon: item.logo,
          logoStyle: item.logoStyle
        }
      })
    ])

    const handleChange = (params: any) => {
      ctx.emit('change', params)
    }

    return {
      handleChange,
      networksOptions
    }
  },
  render() {
    return (
      <MultiSelector
        placeholder="Networks"
        value={this.value}
        options={this.options || this.networksOptions}
        onChange={this.handleChange}
        pageSize={21}
        customRender={(values: MultiSelectorValueType[], valueObjs: MultiSelectorOptionType[]) =>
          valueObjs.length ? (
            <div
              class="inline-block whitespace-nowrap"
              title={valueObjs.map(item => item.label).join('/')}
            >
              <Overlap nodes={valueObjs} />
            </div>
          ) : (
            this.placehodler
          )
        }
        v-slots={{
          total: () => (
            <>
              Networks:
              <span class="text-color1">{` ${
                (this.options || this.networksOptions).filter(e => e.value).length
              }`}</span>
            </>
          )
        }}
      />
    )
  }
})
