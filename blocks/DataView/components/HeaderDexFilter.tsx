import style from './HeaderTagFilter.module.css'
import { MultiSelectorValueType } from '@/components/MultiSelector'
import Overlap from '@/components/Overlap'
import type { ApiDocuments } from '@/services/a2s.namespace'

export default defineComponent({
  name: 'HeaderDexFilter',
  emits: ['change'],
  props: {
    value: {
      type: Array as PropType<MultiSelectorValueType[]>
    }
  },
  setup(props, ctx) {
    const globalConfigStore = useGlobalConfigStore()
    const useDexHook = useDex()
    const dexList = ref<ApiDocuments.proto_DEXResponse[]>([])
    // TODO: get chains by page init, to server render
    watch(
      () => globalConfigStore.value.DataListParams.chains,
      chains => {
        if (chains?.length) {
          setTimeout(() => {
            useDexHook.get(chains).then(list => (dexList.value = list))
          })
        }
      },
      {
        immediate: true
      }
    )

    const tagData = computed(() => [
      {
        label: 'All Dexes',
        value: undefined,
        icon: undefined
      },
      ...dexList.value.map(item => {
        return {
          label: item.name as string,
          value: item.id,
          icon: item.logo,
          logoStyle: item.logoStyle
        }
      })
    ])

    const handleChange = (params: any) => {
      ctx.emit('change', params)
    }

    return {
      tagData,
      globalConfigStore,
      handleChange
    }
  },
  render() {
    return (
      <ul class="flex items-center">
        {this.tagData.map(item => (
          <li
            class={[
              style.subNavItem,
              `${
                this.globalConfigStore.DataListParams &&
                ((!this.globalConfigStore.DataListParams.dexs?.length && !item.value) ||
                (item.value &&
                  this.globalConfigStore.DataListParams.dexs?.indexOf(item.value) !== -1)
                  ? style.subNavItemCur
                  : '')
              }`
            ]}
            onClick={() => {
              this.$emit('change', item.value ? [item.value] : [])
            }}
          >
            {item.icon && <Overlap nodes={[item]} />}
            <span class="px-1" style="vertical-align:-1px">
              {item.label}
            </span>
          </li>
        ))}
      </ul>
    )
  }
})
