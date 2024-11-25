import { useStorage } from '@vueuse/core'
import DetailHeader from '@/blocks/DataDetail/DetailHeader'
import PageToggle from '@/blocks/DataDetail/components/PageToggle'
import PairActionBlock from '@/blocks/DataDetail/components/PairActionBlock'
import PoolBar from '@/blocks/DataDetail/components/PoolBar'
import PoolBlock from '@/blocks/DataDetail/components/PoolBlock'
import SecurityCheck from '@/blocks/DataDetail/components/SecurityCheck'
import TokenInfoBlock from '@/blocks/DataDetail/components/TokenInfoBlock'
import TradeBlock from '@/blocks/DataDetail/components/TradeBlock'
import TradingView from '@/blocks/DataDetail/components/TradingView'
import TransactionsBlock from '@/blocks/DataDetail/components/TransactionsBlock'
import PreviewEmbedCode from '@/blocks/DataDetail/components/PreviewEmbedCode'

import Loading from '@/components/Loading'
import Overlap from '@/components/Overlap'
import { dexSwapLink, isWEDexSupport, getNetByChainId } from '@/constants'
import DetailPageSkeleton from '@/pages/m/components/DetailPageSkeleton'
import { Resolution } from '@/utils/trading'

const swapBarClass =
  'border-color-body cursor-pointer flex bg-bg3 border-t-1 text-primary text-xs px-3 items-center <lg:text-base hover:bg-primary-bg hover:text-primary h-10 <lg:hidden'

export default defineComponent({
  name: 'DetailEmbeddedBlock',
  setup(props, ctx) {
    const LardgeScreen = useLardgeScreen()
    const embededIsStretch = useEmbededIsStretch()
    const route = useRoute()
    const pairDetail = usePairDetail()
    const currentPageCont = ref(route.query.embed === '1' && route.query.info !== '1' ? 1 : 0)
    const intervalSet = useStorage('intervalSet', '')

    const updateIntervalSet = (interval: keyof typeof Resolution) => {
      intervalSet.value = interval
    }
    const changePage = (index: number) => {
      if (
        index == 2 &&
        pairDetail.value?.dex &&
        pairDetail.value?.tokenW0Info?.symbol &&
        pairDetail.value?.tokenW0Info?.symbol
      ) {
        clientOpen(
          dexSwapLink(pairDetail.value?.dex, {
            inputAddress: pairDetail.value?.tokenW0,
            outputAddress: pairDetail.value?.tokenW1,
            chainId: pairDetail.value?.chainId,
            inputSymbol: pairDetail.value?.tokenW0Info.symbol,
            outputSymbol: pairDetail.value?.tokenW1Info.symbol
          })
        )
        return
      } else {
        currentPageCont.value = index
      }
    }

    return {
      embededIsStretch,
      currentPageCont,
      intervalSet,
      updateIntervalSet,
      pairDetail,
      LardgeScreen,
      route,
      changePage
    }
  },
  render() {
    return (
      <div
        class={`bg-bg-detail flex flex-col relative overflow-hidden <lg:pb-14 ${
          this.embededIsStretch ? 'flex-1' : ''
        } `}
      >
        <div class="border-color-border flex bg-bg2 border-t-1 border-b-1 h-10 px-3 text-color1 items-center select-none <lg:h-12 <lg:hidden">
          {this.pairDetail?.network ? (
            <Overlap
              nodes={[
                {
                  icon: this.pairDetail?.network.logo,
                  logoStyle: this.pairDetail?.network.logoStyle
                }
              ]}
            />
          ) : null}
          <span class="font-700 text-xs ml-1 <lg:text-base">{this.pairDetail?.network?.name}</span>
          <nuxt-icon name="outlined/arrow-right" class="h-3 mx-1 text-color3 w-3" />
          {this.pairDetail?.dex ? (
            <Overlap
              nodes={[
                {
                  icon: this.pairDetail?.dex.logo,
                  logoStyle: this.pairDetail?.dex.logoStyle
                }
              ]}
            />
          ) : null}

          <span class="font-700 text-xs ml-1 <lg:text-base">{this.pairDetail?.dex?.name}</span>
          <div class="flex-1"></div>
          <nuxt-icon
            name="outlined/arrow-down-double"
            class={`cursor-pointer h-7 text-color1 hover:text-color3 transform transition ${
              this.embededIsStretch ? '' : 'rotate-180'
            }`}
            onClick={() => (this.embededIsStretch = !this.embededIsStretch)}
          />
        </div>
        <div class="flex-1 overflow-y-auto">
          {this.embededIsStretch ? (
            this.pairDetail ? (
              <>
                <DetailHeader embed />
                <PoolBar />
                <TradeBlock class="<lg:hidden" />
                <div class="border-color-border border-t-1 h-0 my-2 <lg:hidden"></div>
                <PairActionBlock class="<lg:hidden" />
                {this.currentPageCont === 0 && (
                  <>
                    <TradeBlock class="my-2 lg:hidden" />
                    <PoolBlock />
                    <div class="border-color-border border-t-1 h-0 my-2"></div>
                    <SecurityCheck />
                    <div class="border-color-border border-t-1 h-0 my-2"></div>
                    <TokenInfoBlock />
                    {this.route.query.embed != '1' ? <PreviewEmbedCode /> : null}
                  </>
                )}
                {this.currentPageCont === 1 && (
                  <>
                    {this.pairDetail ? (
                      <TradingView
                        style={{ height: '100vw' }}
                        displayName={`${[this.pairDetail?.tokenW0Info, this.pairDetail?.tokenW1Info]
                          .map(e => (e?.symbol || '--').toLocaleUpperCase())
                          .join('/')}`}
                        currentPairId={this.pairDetail?.id}
                        intervalSet={this.intervalSet}
                        onIntervalChange={this.updateIntervalSet}
                      />
                    ) : (
                      <Loading />
                    )}

                    {this.route.query.embed === '1' && this.route.query.trade !== '1' ? null : (
                      <TransactionsBlock />
                    )}
                  </>
                )}
              </>
            ) : (
              <DetailPageSkeleton class="h-full" />
            )
          ) : null}
        </div>

        <PageToggle value={this.currentPageCont} onChange={this.changePage} class="lg:hidden" />

        {/* hide wedex for now */}
        {/* !isWEDexSupport(this.pairDetail?.chainId) &&  */}
        {this.pairDetail ? (
          <div
            class={swapBarClass}
            onClick={() => {
              if (
                this.pairDetail?.dex &&
                this.pairDetail?.tokenW0Info?.symbol &&
                this.pairDetail?.tokenW1Info?.symbol
              ) {
                clientOpen(
                  dexSwapLink(this.pairDetail?.dex, {
                    inputAddress: this.pairDetail?.tokenW0,
                    outputAddress: this.pairDetail?.tokenW1,
                    chainId: this.pairDetail?.chainId,
                    inputSymbol: this.pairDetail?.tokenW0Info.symbol,
                    outputSymbol: this.pairDetail?.tokenW1Info.symbol
                  })
                )
              }
            }}
          >
            <nuxt-icon name="outlined/swap" class="h-4 w-4 <lg:h-5 <lg:w-5" />
            <div class="flex-1 font-700">
              Trade on <span>{this.pairDetail.dex?.name}</span>
            </div>
            <nuxt-icon name="outlined/share" class="h-4 w-4 <lg:h-5 <lg:w-5" />
          </div>
        ) : null}
        {/* {this.pairDetail &&
          isWEDexSupport(this.pairDetail?.chainId) &&
          getNetByChainId(this.pairDetail?.chainId) && (
            <div
              class={swapBarClass}
              onClick={() => {
                if (this.pairDetail) {
                  clientOpen(
                    dexSwapLink(
                      { name: 'WEDex', appUrl: 'https://wedex.finance/' },
                      {
                        inputAddress: this.pairDetail?.tokenW0,
                        outputAddress: this.pairDetail?.tokenW1,
                        chainName: getNetByChainId(
                          this.pairDetail?.chainId
                        )!.name.toLowerCase(),
                        inputSymbol: this.pairDetail?.tokenW0Info.symbol,
                        outputSymbol: this.pairDetail?.tokenW1Info.symbol
                      }
                    )
                  )
                }
              }}
            >
              <nuxt-icon
                name="outlined/swap"
                class='h-4 w-4 <lg:h-5 <lg:w-5'
              />
              <div class="flex-1 font-700">Trade on WEDex</div>
              <nuxt-icon
                name="outlined/share"
                class='h-4 w-4 <lg:h-5 <lg:w-5'
              />
            </div>
          )} */}
      </div>
    )
  }
})
