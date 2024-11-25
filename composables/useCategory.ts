import { services } from '@/services'

export function useCategory() {
  const list = useCategoryList()
  const loading = ref(false)

  const getList = async () => {
    if (!list.value.length && !loading.value) {
      loading.value = true
      const { error, data } = await services['Token@get-token-categories-list']()
      if (!error) {
        list.value = data?.list || []
      } else {
        list.value = []
      }
      loading.value = false
    }
    // console.log('useCategory getList', list.value, process.client)
    return list.value
  }

  return {
    get: getList,
    list
  }
}
