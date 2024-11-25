import { Web3ModalSign } from '@web3modal/sign-html'
import { defineStore } from 'pinia'
import { supportedNetworks } from '@/constants'

export type coinbaseProvider = {
  ethereum: any
}
export type WalletState = {
  // wallet address
  address?: string
  chainInfo?: { id: number } & Record<string, any>
  web3modal?: Web3ModalSign
  provider?: any
}
export type coinbaseWindowType = {
  providers: Array<{
    close: () => void
  }>
}

export const useWalletStore = defineStore('wallet', {
  state: (): WalletState => ({
    address: undefined,
    chainInfo: undefined,
    web3modal: undefined
  }),
  getters: {
    connected: state => !!state.address,
    chainId: state => state.chainInfo?.id,
    explorerUrl: state => state.chainInfo?.blockExplorers.default.url
  },
  actions: {
    init() {
      // begin
      const web3Modal = new Web3ModalSign({
        projectId: import.meta.env.VITE_WEB3MODAL_PROJECT_ID,
        metadata: {
          name: 'Web3Modal',
          description: 'Web3Modal',
          url: 'web3modal.com',
          icons: ['https://walletconnect.com/_next/static/media/logo_mark.84dd8525.svg']
        }
      })
      this.web3modal = web3Modal

      // watchAccount(account => {
      //   this.address = account.address
      // })
      // watchNetwork(network => {
      //   this.chainInfo = network.chain
      // })

      return this.web3modal
    },
    switchNetwork(chain?: { chainId?: number; chainName?: string }) {
      let result = chain?.chainId
      if (!result) {
        const targetChain: any = supportedNetworks.find(
          e => e.name.toLowerCase() === chain?.chainName?.toLowerCase()
        )
        if (targetChain) {
          result = targetChain.chainId
        }
      }

      // const session = await web3Modal.connect({
      //   requiredNamespaces: {
      //     eip155: {
      //       methods: ['eth_sendTransaction', 'personal_sign'],
      //       chains: ['eip155:1'],
      //       events: ['chainChanged', 'accountsChanged']
      //     }
      //   }
      // })
    },
    disconnectWallet() {
      this.address = undefined
      this.chainInfo = undefined
    }
  }
})

export type WalletStore = ReturnType<typeof useWalletStore>
