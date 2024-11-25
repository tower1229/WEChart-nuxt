import { UButton, UCheckbox } from '@/uComponents'
import { useClipboard } from '@vueuse/core'
import { useMessage } from 'naive-ui'

const PreviewModal = defineComponent({
  name: 'PreviewModal',
  setup(props, ctx) {
    const route = useRoute()
    const modalIsOpen = useEmbedModalIsOpen()
    const useThemeColor = useColorOverrides()
    const message = useMessage()
    const pairDetail = usePairDetail()
    const LardgeScreen = useLardgeScreen()
    const EmbedCodeConfig = useState<{
      trade: '0' | '1'
      info: '0' | '1'
      theme: 'dark' | 'light'
    }>('useEmbedCodeConfig', () => ({
      trade: route.query.trade === '0' ? '0' : '1',
      info: route.query.info === '0' ? '0' : '1',
      theme: route.query.theme === 'light' ? 'light' : 'dark'
    }))
    const router = useRouter()
    const handleHome = async () => {
      router.push(`/`)
    }

    const embedUrlParam = computed(
      () =>
        `${process.client ? window.location.href : '/'}?embed=1&theme=${
          EmbedCodeConfig.value.theme
        }&trade=${EmbedCodeConfig.value.trade}&info=${EmbedCodeConfig.value.info}`
    )
    const embedCode = computed(
      () =>
        `<style>#wechart-embed{position:relative;width:100%;padding-bottom:100%;}@media(min-width:1400px){#wechart-embed{padding-bottom:65%;}}#wechart-embed iframe{position:absolute;width:100%;height:100%;top:0;left:0;border:0;}</style>
        <div id="wechart-embed"><iframe src="${embedUrlParam.value}"></iframe></div>`
    )
    const { copy } = useClipboard({ source: embedCode })

    const handleClickCopy = () => {
      copy().then(() => {
        message.success('Embed code copied to clipboard!')
      })
    }

    const updateTheme = (theme: 'light' | 'dark') => {
      EmbedCodeConfig.value.theme = theme
    }

    return {
      modalIsOpen,
      useThemeColor,
      EmbedCodeConfig,
      handleHome,
      embedUrlParam,
      handleClickCopy,
      updateTheme,
      pairDetail,
      LardgeScreen
    }
  },
  render() {
    return process.client ? (
      <div class={'bg-color-body h-full w-full top-0 left-0 z-100 fixed overflow-y-auto '}>
        <div class="flex p-4 items-center justify-between relative">
          <div class="text-lg text-color1 z-2 relative">
            Embed {this.pairDetail?.tokenW0Info?.symbol}/{this.pairDetail?.tokenW1Info?.symbol}
          </div>
          {/* copy button */}
          <div class="text-center w-full p-4 top-0 left-0 z-1 absolute <lg:top-auto <lg:bottom-0 <lg:fixed">
            <UButton
              ghost
              size={this.LardgeScreen ? 'medium' : 'large'}
              color={this.useThemeColor.color3}
              textColor={this.useThemeColor.color2}
              onClick={this.handleClickCopy}
            >
              <nuxt-icon name="outlined/copy" class="h-4 mr-1 w-4" filled /> Copy Embeded Code
            </UButton>
          </div>
          {/* close button */}
          <nuxt-icon
            name="outlined/close"
            class="cursor-pointer h-7 w-7 z-2 relative hover:text-color1"
            filled
            onClick={() => (this.modalIsOpen = false)}
          />
        </div>
        <div class="bg-bg-detail flex text-center p-6 gap-4 justify-center">
          <UCheckbox
            checked-value="1"
            unchecked-value="0"
            v-model:checked={this.EmbedCodeConfig.trade}
          >
            Show trades
          </UCheckbox>
          <UCheckbox
            checked-value="1"
            unchecked-value="0"
            v-model:checked={this.EmbedCodeConfig.info}
          >
            Show info
          </UCheckbox>
          <UCheckbox
            checked-value="light"
            unchecked-value="dark"
            checked={this.EmbedCodeConfig.theme}
            onUpdateChecked={this.updateTheme}
          >
            Light theme
          </UCheckbox>
          <UCheckbox
            checked-value="dark"
            unchecked-value="light"
            checked={this.EmbedCodeConfig.theme}
            onUpdateChecked={this.updateTheme}
          >
            Dark theme
          </UCheckbox>
        </div>
        <div class="m-auto min-w80 max-w-[80vw]">
          <div id="wechart-embed">
            <iframe src={`${this.embedUrlParam}`}></iframe>
          </div>
        </div>
        <div class="flex p-4 justify-center items-center">
          <img
            src="/logo/logo.png"
            class="cursor-pointer h-6 mx-2.5 w-6"
            alt="logo"
            onClick={this.handleHome}
          />
          <div class="cursor-pointer font-bold text-lg text-color1" onClick={this.handleHome}>
            TokenChart
          </div>
        </div>
      </div>
    ) : null
  }
})

export default defineComponent({
  name: 'PreviewEmbedCode',
  setup(props, ctx) {
    const LardgeScreen = useLardgeScreen()
    const useThemeColor = useColorOverrides()

    const modalIsOpen = useEmbedModalIsOpen()

    return {
      LardgeScreen,
      useThemeColor,
      modalIsOpen
    }
  },
  render() {
    return (
      <div class="border-color-border border-t-1 p-4">
        <UButton
          size={this.LardgeScreen ? 'medium' : 'large'}
          ghost
          color={this.useThemeColor.color3}
          textColor={this.useThemeColor.color1}
          class="w-full"
          onClick={() => (this.modalIsOpen = true)}
        >
          <nuxt-icon name="outlined/code" class="h-3.5 mr-1 w-3.5" filled /> Embeded this chart
        </UButton>
        {this.modalIsOpen && <PreviewModal />}
      </div>
    )
  }
})
