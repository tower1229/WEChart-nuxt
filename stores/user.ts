import { useStorage } from '@vueuse/core'
import { defineStore } from 'pinia'
import { STORE_KEY_TOKEN, STORE_KEY_TOKEN_ADRRESS } from '@/constants'
import { services } from '@/services'
import { useWalletStore } from '@/stores'

export type UserState = {
  // user token
  token: string | null
  address: string | null
}

const REF_STORE_KEY_TOKEN = useStorage(STORE_KEY_TOKEN, '')
const REF_STORE_KEY_TOKEN_ADRRESS = useStorage(STORE_KEY_TOKEN_ADRRESS, '')

export const useUserStore = defineStore('user', {
  state: (): UserState => ({
    token: REF_STORE_KEY_TOKEN.value,
    address: REF_STORE_KEY_TOKEN_ADRRESS.value
  }),
  getters: {
    logged: state => !!state.token
  },
  actions: {
    refreshToken(token?: string) {
      if (token) {
        this.token = token
        REF_STORE_KEY_TOKEN.value = this.token as string
      }
    },

    onLogin(token: string, walletAddress?: string) {
      REF_STORE_KEY_TOKEN.value = token
      if (walletAddress) {
        this.address = walletAddress
        REF_STORE_KEY_TOKEN_ADRRESS.value = walletAddress
      }
      this.token = token
    },
    logout(msg?: false | string, keepWalletState?: boolean) {
      const walletStore = useWalletStore()
      this.token = null
      this.address = null
      REF_STORE_KEY_TOKEN.value = null
      REF_STORE_KEY_TOKEN_ADRRESS.value = null
      if (!keepWalletState) {
        walletStore.disconnectWallet()
      }

      if (msg) {
        console.info(typeof msg === 'string' ? msg : 'You have been logged out')
      }
    }
  }
})
