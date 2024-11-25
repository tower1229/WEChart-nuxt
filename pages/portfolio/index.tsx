import Portfolio from '@/blocks/Portfolio'
import WalletAddress from '@/blocks/Portfolio/components/WalletAddress'
import TopHeader from '@/pages/m/components/TopHeader'

export default defineComponent({
  name: 'MobilePortfolio',
  setup() {
    const theRef = ref()
    const setCurrentAddress = (value: string) => {
      theRef.value && theRef.value.setCurrentAddress(value)
    }
    const currentAddress = computed(() => (theRef.value ? theRef.value.currentAddress : undefined))

    return {
      theRef,
      currentAddress,
      setCurrentAddress
    }
  },
  render() {
    return (
      <div class="flex flex-col h-[100vh]">
        <TopHeader
          title="Portfolio"
          v-slots={{
            extention: () => (
              <WalletAddress
                address={this.currentAddress}
                onUpdateAddress={this.setCurrentAddress}
              />
            )
          }}
        />
        <Portfolio ref={ref => (this.theRef = ref)} class="flex-1 overflow-hidden" />
      </div>
    )
  }
})
