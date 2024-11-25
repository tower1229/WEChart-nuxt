import { NPagination } from 'naive-ui'
import type { PaginationProps } from 'naive-ui'

import './index.css'

export type UPaginationPropsType = PaginationProps

export const UPagination = defineComponent({
  extends: NPagination,
  setup(props, ctx) {
    return () => <NPagination class="u-pagination" {...props} v-slots={ctx.slots} />
  }
})
