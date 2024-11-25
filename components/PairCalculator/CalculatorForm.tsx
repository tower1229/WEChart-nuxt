import Overlap from '@/components/Overlap'
import { UForm, UFormItem, UInputNumber, UInput } from '@/uComponents'
import { formatUnits, formatBigNumber, formatCurrency } from '@/utils/number'

export type AlertSetType = {
  tokenW0Number: number
  tokenW1Number?: number | string
}

type CaclulatorItem = {
  logo: string
  symbol: string
  logoStyle?: Record<string, any>
  price: number
  decimals: number
}

export default defineComponent({
  name: 'CalculatorForm',
  props: {
    tokenPair: {
      type: Array as PropType<CaclulatorItem[]>,
      required: true
    }
  },
  setup(props, ctx) {
    const formData = ref<AlertSetType>({ tokenW0Number: 0, tokenW1Number: 0 })
    const LardgeScreen = useLardgeScreen()
    const reverse = ref(false)
    const finnalPair = computed(() => {
      const copyPair = [...props.tokenPair]
      return reverse.value ? copyPair.reverse() : copyPair
    })

    const thePrice = computed(() =>
      formatUnits(finnalPair.value[0].price, finnalPair.value[1].decimals)
    )

    const calculatResult = computed(() => formData.value.tokenW0Number * Number(thePrice.value))

    const caculatorTip = computed(() => {
      if (formData.value.tokenW0Number) {
        return `${formData.value.tokenW0Number} ${finnalPair.value[0].symbol} = ${formatBigNumber(
          calculatResult.value
        )} ${finnalPair.value[1].symbol}`
      } else {
        return ''
      }
    })

    if (process.client) {
      watch(
        () => calculatResult.value,
        result => {
          if (!isNaN(Number(result))) {
            formData.value.tokenW1Number = formatCurrency(result)
          }
          console.log(
            'CalculatorForm watch: calculatResult=',
            result,
            formData.value,
            caculatorTip.value
          )
        }
      )
    }

    const inputProps = computed(() => {
      return {
        tokenW0Number: (
          <div class="flex border-bg2 border-l-1 max-w-20 pl-1 text-color1 items-center">
            <Overlap
              class="h-4 w-4"
              nodes={[
                {
                  icon: finnalPair.value[0].logo,
                  logoStyle: finnalPair.value[0].logoStyle
                }
              ]}
            />
            <div class="ml-0.5">{finnalPair.value[0].symbol}</div>
          </div>
        ),
        tokenW1Number: (
          <div class="flex border-bg2 border-l-1 max-w-20 pl-1 text-color1 items-center">
            <Overlap
              class="h-4 w-4"
              nodes={[
                {
                  icon: finnalPair.value[1].logo,
                  logoStyle: finnalPair.value[1].logoStyle
                }
              ]}
            />
            <div class="ml-0.5">{finnalPair.value[1].symbol}</div>
          </div>
        )
      }
    })

    return {
      formData,
      inputProps,
      reverse,
      caculatorTip,
      LardgeScreen
    }
  },
  render() {
    const triggerReverse = () => {
      this.reverse = !this.reverse
      // reset
      this.formData.tokenW0Number = 0
      this.formData.tokenW1Number = 0
    }

    return (
      <div>
        <UForm size={this.LardgeScreen ? 'small' : 'medium'}>
          <UFormItem
            v-slots={{
              label() {
                return <div class="text-color3">Swap</div>
              }
            }}
          >
            <UInputNumber
              class="w-full"
              value={this.formData.tokenW0Number}
              min={0}
              v-slots={{
                suffix: () => this.inputProps?.tokenW0Number
              }}
              onUpdate:value={value => (this.formData.tokenW0Number = value || 0)}
            />
          </UFormItem>
          <UFormItem
            labelStyle={{
              position: 'relative'
            }}
            v-slots={{
              label() {
                return (
                  <div class="text-color3">
                    <span onClick={triggerReverse}>
                      <nuxt-icon
                        name="outlined/swap"
                        class="cursor-pointer h-5 transform -top-2 right-18 text-color1 w-5 rotate-90 absolute hover:text-primary"
                      />
                    </span>
                    To
                  </div>
                )
              }
            }}
          >
            <UInput
              class="w-full"
              value={String(this.formData.tokenW1Number)}
              v-slots={{
                suffix: () => this.inputProps?.tokenW1Number
              }}
              readonly
            />
          </UFormItem>
        </UForm>

        <div class="text-color3">{this.caculatorTip}</div>
      </div>
    )
  }
})
