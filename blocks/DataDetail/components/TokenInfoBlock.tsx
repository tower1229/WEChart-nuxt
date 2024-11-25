import { UAddress } from '@/uComponents'

import SocialIcon from '@/components/SocialIcon'
import { formatCurrency, formatUnits } from '@/utils/number'
import { socialLinkTransform } from '@/utils/social'

const socialTagClass =
  'capitalize min-w-25 h-6 flex items-center px-2 text-color2 border-1 border-color-border rounded-sm hover:bg-primary-bg hover:text-primary hover:border-primary-bg cursor-pointer <lg:h-8'
const socialIconClass = 'w-4 h-4 mr-2 text-[0] leading-0'

const urlSuffix = (chainId: number) => {
  let result = ''
  switch (chainId) {
    case 57:
      // syscoin
      result = '/token-holders'
      break
    default:
      result = '#balances'
  }
  return result
}

const iconRectClass = 'h-4 w-4 <lg:h-5 <lg:w-5'

export default defineComponent({
  name: 'TokenInfoBlock',
  setup(props, ctx) {
    const NetworkHook = useNetwork()
    const pairDetail = usePairDetail()

    const dataList = computed<any[]>(() =>
      pairDetail.value
        ? [
            {
              label: 'Total Supply',
              content: (
                <strong>
                  {formatCurrency(
                    formatUnits(
                      pairDetail.value.tokenW0Info?.totalSupply || 0,
                      pairDetail.value.tokenW0Info?.decimals
                    )
                  )}
                </strong>
              )
            },
            {
              label: 'Holders',
              content: (
                <a
                  href={
                    NetworkHook.getNetByChainId(
                      pairDetail.value.tokenW0Info?.chainId
                    ).value?.explorer?.replace(/\/$/, '') +
                    '/token/' +
                    pairDetail.value.tokenW0Info?.contractAddress +
                    urlSuffix(pairDetail.value.chainId || 1)
                  }
                  target="_blank"
                >
                  <nuxt-icon name="outlined/share" class={'text-color3 ' + iconRectClass} />
                </a>
              )
            },
            {
              label: 'Contract',
              content: (
                <UAddress
                  class="w-full"
                  address={pairDetail.value.tokenW0Info?.contractAddress}
                  blockchainExplorerUrl={
                    NetworkHook.getNetByChainId(
                      pairDetail.value.tokenW0Info?.chainId
                    ).value?.explorer?.replace(/\/$/, '') + '/address/'
                  }
                />
              )
            }
          ]
        : []
    )

    return {
      pairDetail,
      dataList
    }
  },
  render() {
    return (
      <div class="bg-color-body rounded m-2 text-xs min-h-20 py-2 px-3 relative <lg:text-base">
        <div class="flex font-bold text-sm text-color1 items-center">
          <div class="flex-1 whitespace-nowrap <lg:text-base">Project Info</div>
          <span
            class="font-normal text-xs ml-2 text-color3 truncate <lg:text-sm"
            title={`${this.pairDetail?.tokenW0Info?.symbol} ${this.pairDetail?.tokenW0Info?.name}`}
          >
            {this.pairDetail?.tokenW0Info?.symbol}
            <span class="ml-1">{this.pairDetail?.tokenW0Info?.name}</span>
          </span>
        </div>
        {this.pairDetail ? (
          <>
            {/* base */}
            <div class="py-2 relative">
              {this.dataList.map(item => (
                <div class="flex mb-2 items-center last:mb-0">
                  {item.label && <div class="flex-1 mr-1 text-color3">{item.label}</div>}
                  <div class=" text-color4 truncate">{item.content}</div>
                </div>
              ))}

              {/* token logo */}
              {/* {this.pairDetail.tokenW0Info?.logo && (
                <div class="bg-white rounded-full h-7 top-1 right-0 w-7 absolute overflow-hidden">
                  <img src={this.pairDetail.tokenW0Info?.logo} class="h-full w-full" />
                </div>
              )} */}
            </div>

            {/* social */}
            {(this.pairDetail.tokenW0Info?.links || []).length > 0 && (
              <div class="flex flex-wrap mb-2 py-2 gap-2">
                {this.pairDetail.tokenW0Info?.links.map((item: any) => (
                  <a
                    href={socialLinkTransform(item.value, item.key)}
                    target="_blank"
                    class={socialTagClass}
                  >
                    <SocialIcon icon={item.key} class={socialIconClass} />
                    {item.key || '--'}
                  </a>
                ))}
              </div>
            )}
          </>
        ) : null}

        {/* Description */}
        <div class="text-color4">
          <div class="flex">
            <div class="flex-1 font-700 mb-2 text-color4">Description</div>
            <a href={import.meta.env.VITE_LAUNCH_URL} target="_blank" class="hover:text-primary">
              Update
              <nuxt-icon
                name="outlined/share"
                class={'-mt-[2px] ml-1 text-color3 align-middle ' + iconRectClass}
              />
            </a>
          </div>
          <div class="text-color3">
            {this.pairDetail?.tokenW0Info?.description || 'No description'}
          </div>
        </div>
      </div>
    )
  }
})
