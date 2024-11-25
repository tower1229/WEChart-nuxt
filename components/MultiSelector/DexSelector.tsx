import {
  default as MultiSelector,
  MultiSelectorOptionType,
  MultiSelectorValueType
} from '@/components/MultiSelector'
import Overlap from '@/components/Overlap'
import { services } from '@/services'
import type { ApiDocuments } from '@/services/a2s.namespace'

export default defineComponent({
  name: 'DexSelector',
  props: {
    value: {
      type: Array as PropType<MultiSelectorValueType[]>
    }
  },
  emits: ['change'],
  setup(props, ctx) {
    const globalConfigStore = useGlobalConfigStore()
    const hotList = ref<ApiDocuments.proto_DEXResponse[]>([])
    const list = ref<ApiDocuments.proto_DEXResponse[]>([])
    const queryParam = ref({
      ad: 0,
      chains: globalConfigStore.value.DataListParams?.chains || []
    })

    const getHotList = async () => {
      const { error, data } = await services['DEX@get-dex-list']({
        ...queryParam.value,
        ad: 1
      })
      if (!error) {
        hotList.value = data?.list || []
      } else {
        hotList.value = []
      }
    }

    const loading = ref(false)
    const getDexList = async () => {
      if (!loading.value) {
        loading.value = true
        const { error, data } = await services['DEX@get-dex-list'](queryParam.value)
        if (!error) {
          list.value = data?.list || []
        } else {
          list.value = []
        }
        loading.value = false
      }
    }

    // init
    getHotList()
    getDexList()
    // listener
    watch(
      () => globalConfigStore.value.DataListParams,
      () => {
        if (globalConfigStore.value.DataListParams) {
          if (
            queryParam.value.chains.join(',') !==
            globalConfigStore.value.DataListParams.chains?.join(',')
          ) {
            queryParam.value = {
              ad: 0,
              chains: globalConfigStore.value.DataListParams?.chains || []
            }
            getHotList()
            getDexList()
          }
        }
      },
      {
        deep: true
      }
    )

    const options = computed(() => [
      {
        label: 'All Dexes',
        value: undefined
      },
      ...list.value.map(item => {
        return {
          label: item.name as string,
          value: item.id,
          icon: item.logo,
          logoStyle: item.logoStyle
        }
      })
    ])

    // when dexs change, check value useable
    watch(
      () => options.value,
      () => {
        if (Array.isArray(props.value) && props.value.length) {
          const useabledValue = props.value.filter(val =>
            options.value.find(opt => opt.value === val)
          )
          if (useabledValue.length !== props.value.length) {
            // remove disabled dex from param
            globalConfigStore.value.DataListParams.dexs = useabledValue as string[]
          }
        }
      }
    )

    const handleChange = (params: any) => {
      ctx.emit('change', params)
    }

    const hostOptions = computed(() =>
      hotList.value.map(item => {
        return {
          label: item.name as string,
          value: item.id,
          icon: item.logo,
          logoStyle: item.logoStyle
        }
      })
    )

    return {
      globalConfigStore,
      queryParam,
      options,
      hostOptions,
      handleChange
    }
  },
  render() {
    return (
      <MultiSelector
        placeholder="Dexes"
        value={this.value}
        options={this.options}
        onChange={this.handleChange}
        customRender={(values: MultiSelectorValueType[], valueObjs: MultiSelectorOptionType[]) =>
          valueObjs.length ? (
            <div
              class="inline-block whitespace-nowrap"
              title={valueObjs.map(item => item.label).join('/')}
            >
              <Overlap nodes={valueObjs} />
            </div>
          ) : (
            'Dexes'
          )
        }
        topOptions={this.hostOptions}
        v-slots={{
          top: () =>
            this.hostOptions.length ? (
              <>
                Hot Dexes:
                <span class="text-color1">{` ${
                  this.hostOptions.filter(e => e.value).length
                }`}</span>
              </>
            ) : null,
          total: () => (
            <>
              Dexes:
              <span class="text-color1">{` ${this.options.filter(e => e.value).length}`}</span>
            </>
          )
        }}
      />
    )
  }
})
