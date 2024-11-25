import type { DatePickerProps } from 'naive-ui'
import { NDatePicker } from 'naive-ui'

export type UDatePickerPropsType = DatePickerProps

export const UDatePicker = defineComponent({
  name: 'UDatePicker',
  extends: NDatePicker,
  setup(props, ctx) {
    return () => (
      <NDatePicker
        {...props}
        v-slots={{
          'date-icon': () => <nuxt-icon name="outlined/calender" class="text-color2" />,
          ...ctx.slots
        }}
      />
    )
  }
})
