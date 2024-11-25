import { UAddress } from '@/uComponents'
import { formatBigNumber } from '@/utils/number'
import passImg from '@/assets/security-pass.png'
import unpassImg from '@/assets/security-unpass.png'

const checkIconClass = 'w-3.5 h-3.5 ml-1'
const yesOrNo = (value: boolean) => (value ? 'YES' : 'NO')

export default defineComponent({
  name: 'SecurityCheck',
  setup(props, ctx) {
    const Pair = usePair()
    const pairDetail = usePairDetail()
    const HoneypotIsHook = useHoneypotIs()
    const TokensnifferHook = useTokensniffer()
    const GopluslabsHook = useGopluslabs()

    const dataList = ref<
      {
        label: string
        value?: boolean
        content: any
        icon?: boolean
      }[]
    >([])

    GopluslabsHook.init().then(supportedChains => {
      if (
        pairDetail.value?.network?.chainId &&
        GopluslabsHook.isSupport(pairDetail.value.network.chainId) &&
        pairDetail.value.tokenW0
      ) {
        GopluslabsHook.check(pairDetail.value.network.chainId, pairDetail.value.tokenW0).then(
          res => {
            dataList.value = [
              {
                label: 'Contract Verified',
                value: res.is_open_source === '1',
                icon: true,
                content: yesOrNo(res.is_open_source === '1')
              },
              {
                label: 'Honeypot',
                value: res.is_honeypot !== '1',
                icon: true,
                content: yesOrNo(res.is_honeypot === '1')
              },
              {
                label: 'Buy Tax',
                value: Number(res.buy_tax) === 0,
                icon: true,
                content: yesOrNo(Number(res.buy_tax) !== 0)
              },
              {
                label: 'Sell Tax',
                value: Number(res.sell_tax) === 0,
                icon: true,
                content: yesOrNo(Number(res.sell_tax) !== 0)
              },
              {
                label: 'Proxy Contract',
                value: res.is_proxy !== '1',
                icon: true,
                content: yesOrNo(res.is_proxy === '1')
              },
              {
                label: 'Mintable',
                value: res.is_mintable !== '1',
                icon: true,
                content: yesOrNo(res.is_mintable === '1')
              },
              {
                label: 'Retrieve Ownership',
                value: res.can_take_back_ownership !== '1',
                icon: true,
                content: yesOrNo(res.can_take_back_ownership === '1')
              },
              {
                label: 'Balance Modifiable',
                value: res.owner_change_balance !== '1',
                icon: true,
                content: yesOrNo(res.owner_change_balance === '1')
              },
              {
                label: 'Hidden Owner',
                value: res.hidden_owner !== '1',
                icon: true,
                content: yesOrNo(res.hidden_owner === '1')
              },
              {
                label: 'Selfdestruct',
                value: res.selfdestruct !== '1',
                icon: true,
                content: yesOrNo(res.selfdestruct === '1')
              },
              {
                label: 'External Call Risk',
                value: res.external_call !== '1',
                icon: true,
                content: yesOrNo(res.external_call === '1')
              },
              {
                label: 'Buy Available',
                value: res.cannot_buy !== '1',
                icon: true,
                content: yesOrNo(res.cannot_buy === '1')
              },
              {
                label: 'Max Sell Ratio',
                value: res.cannot_sell_all !== '1',
                icon: true,
                content: yesOrNo(res.cannot_sell_all === '1')
              },
              {
                label: 'Tax Modifiable',
                value: res.slippage_modifiable !== '1',
                icon: true,
                content: yesOrNo(res.slippage_modifiable === '1')
              },
              {
                label: 'Transfer Pausable',
                value: res.transfer_pausable !== '1',
                icon: true,
                content: yesOrNo(res.transfer_pausable === '1')
              },
              {
                label: 'Blacklisted',
                value: res.is_blacklisted !== '1',
                icon: true,
                content: yesOrNo(res.is_blacklisted === '1')
              },
              {
                label: 'Whitelisted',
                value: res.is_whitelisted !== '1',
                icon: true,
                content: yesOrNo(res.is_whitelisted === '1')
              },
              {
                label: 'Unlimited Number of Transactions',
                value: res.is_anti_whale !== '1',
                icon: true,
                content: yesOrNo(res.is_anti_whale === '1')
              },
              {
                label: 'Antiwhale Modifiable',
                value: res.anti_whale_modifiable !== '1',
                icon: true,
                content: yesOrNo(res.anti_whale_modifiable === '1')
              },
              {
                label: 'Trading Cooldown',
                value: res.trading_cooldown !== '1',
                icon: true,
                content: yesOrNo(res.trading_cooldown === '1')
              },
              {
                label: 'Personal Tax Modifiable',
                value: res.personal_slippage_modifiable !== '1',
                icon: true,
                content: yesOrNo(res.personal_slippage_modifiable === '1')
              },
              {
                label: 'Can Be Trusted',
                value: res.trust_list === '1',
                icon: true,
                content: yesOrNo(res.trust_list === '1')
              },
              {
                label: 'Owner Address',
                content: res.owner_address ? <UAddress address={res.owner_address} /> : 'Unknown'
              },
              {
                label: 'Owner Balance',
                content:
                  res.owner_balance !== undefined
                    ? res.owner_balance > 1000
                      ? formatBigNumber(res.owner_balance)
                      : res.owner_balance
                    : 'Unknown'
              },
              {
                label: 'Owner Percent',
                content: res.owner_percent !== undefined ? `${res.owner_percent * 100}%` : 'Unknown'
              },
              {
                label: 'Creator Address',
                content: res.creator_address ? (
                  <UAddress address={res.creator_address} />
                ) : (
                  'Unknown'
                )
              },
              {
                label: 'Creator Balance',
                content:
                  res.creator_balance > 1000
                    ? formatBigNumber(res.creator_balance)
                    : res.creator_balance
              },
              {
                label: 'Creator Percent',
                content:
                  res.creator_percent !== undefined ? `${res.creator_percent * 100}%` : 'Unknown'
              },
              {
                label: 'Pair Holders',
                content: res.lp_holder_count
              }
            ]
          }
        )
      } else {
        console.warn(
          `SecurityCheck fail: not support chainId: ${pairDetail.value?.network?.chainId}`
        )
      }
    })

    const isStretch = ref(false)

    const finnalList = computed(() =>
      isStretch.value ? dataList.value : dataList.value.slice(0, 4)
    )

    return {
      Pair,
      isStretch,
      finnalList,
      TokensnifferHook,
      HoneypotIsHook,
      pairDetail
    }
  },
  render() {
    return (this.pairDetail?.network?.chainId &&
      this.HoneypotIsHook.isSupport(this.pairDetail?.network.chainId)) ||
      (this.pairDetail?.network?.chainId &&
        this.TokensnifferHook.isSupport(this.pairDetail?.network.chainId)) ||
      this.finnalList.length ? (
      <div class="bg-color-body rounded mx-2 text-xs py-2 px-3 leading-6 <lg:text-base <lg:leading-8">
        <div class="font-bold text-sm text-color1 <lg:text-base">Security</div>

        <div class="mt-2 grid text-color4 grid-cols-2">
          {this.HoneypotIsHook.isSupport(this.pairDetail?.network?.chainId!) && (
            <div
              class="cursor-pointer flex items-center hover:text-primary"
              onClick={() => {
                this.HoneypotIsHook.check(
                  this.pairDetail?.network?.chainId!,
                  this.pairDetail?.tokenW0!
                )
              }}
            >
              Honeypot.is
              <nuxt-icon name="outlined/share" class={'text-color3 ml-1 h-4 w-4 <lg:h-5 <lg:w-5'} />
            </div>
          )}
          {this.TokensnifferHook.isSupport(this.pairDetail?.network?.chainId!) && (
            <div
              class="cursor-pointer flex items-center hover:text-primary"
              onClick={() => {
                this.TokensnifferHook.check(
                  this.pairDetail?.network?.chainId!,
                  this.pairDetail?.tokenW0!
                )
              }}
            >
              TokenSinffer.js
              <nuxt-icon name="outlined/share" class="h-4 ml-1 text-color3 w-4 <lg:h-5 <lg:w-5" />
            </div>
          )}
        </div>

        <div class="font-bold  text-color3">by GoPlus +</div>
        {this.finnalList.map(item => (
          <div class="flex items-center">
            <div class={`flex-1 mr-1 text-color4 overflow-hidden`}>{item.label}</div>
            <div class={'text-color2 truncate'}>{item.content}</div>
            {item.icon ? (
              item.value ? (
                <img src={passImg} class={checkIconClass} />
              ) : (
                <img src={unpassImg} class={checkIconClass} />
              )
            ) : null}
          </div>
        ))}
        <div
          class="cursor-pointer flex text-color3 items-center hover:text-color1"
          onClick={() => (this.isStretch = !this.isStretch)}
        >
          {this.isStretch ? 'Less' : 'More'}
          <nuxt-icon
            name="outlined/arrow-down"
            class={
              'h-3 w-3 transform transition transition-all ml-1' +
              (this.isStretch ? ' rotate-180' : '')
            }
          />
        </div>
      </div>
    ) : null
  }
})
