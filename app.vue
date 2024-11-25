<template>
  <UStyleProvider>
    <NMessageProvider>
      <ULoadingBarProvider>
        <ULoadingBar />
        <UUploadProvider :onUpload="onUpload">
          <Head>
            <Style type="text/css" :children="innerStyle"></Style>
          </Head>
          <TopHeader fixed v-if="route.query?.embed != '1'" />
          <PairCaroucel v-if="route.query?.embed != '1'" />
          <div class="flex-1 overflow-hidden lg:flex">
            <ChainNav v-if="route.query?.embed != '1'" />
            <NuxtPage page-key="static" />
          </div>
        </UUploadProvider>
      </ULoadingBarProvider>
    </NMessageProvider>
  </UStyleProvider>
</template>

<script setup lang="ts">
import { UStyleProvider, UUploadProvider, ULoadingBarProvider, ULoadingBar } from '@/uComponents'
import { upload as onUpload } from '@/services/a2s.adapter'
import { NMessageProvider } from 'naive-ui'
import '@/assets/styles/index.css'
import ChainNav from '@/blocks/ChainNav'
import PairCaroucel from '@/blocks/PairCaroucel'

import TopHeader from '@/pages/m/components/TopHeader'

const route = useRoute()
const globalConfigStore = useGlobalConfigStore()
const cookieTheme = useCookie<'dark' | 'light'>('cookieTheme', {
  default: () => 'dark'
})
console.log('app log:', route.query.theme)
globalConfigStore.value.theme = route.query.theme === 'light' ? 'light' : cookieTheme.value
const useThemeColor = useColorOverrides(globalConfigStore.value.theme)

const innerStyle = computed(() => {
  const { r, g, b } = hex2rgb(useThemeColor.value.primaryColor)
  return `:root {
          --u-body-color: ${useThemeColor.value.bodyColor};
          --u-primary-value: ${r}, ${g}, ${b};
          --u-color-1: ${useThemeColor.value.color1};
          --u-color-2: ${useThemeColor.value.color2};
          --u-color-3: ${useThemeColor.value.color3};
          --u-color-4: ${useThemeColor.value.color4};
          --u-color-border: ${useThemeColor.value.colorBorder};
          --u-color-hover: ${useThemeColor.value.colorHover};
          --u-primary-color: ${useThemeColor.value.primaryColor};
          --u-primary-bg: ${useThemeColor.value.primaryBg};
          --u-bg-1: ${useThemeColor.value.bg1};
          --u-bg-2: ${useThemeColor.value.bg2};
          --u-bg-3: ${useThemeColor.value.bg3};
          --u-bg-detail: ${useThemeColor.value.bgDetailEmbed};
          --u-color-up: ${useThemeColor.value.colorUp};
          --u-color-down: ${useThemeColor.value.colorDown};
          --u-color-scrollbar: ${useThemeColor.value.colorScrollbar};
          --u-error-color: ${useThemeColor.value.errorColor};
          --u-success-color: ${useThemeColor.value.successColor};
          --u-warning-color: ${useThemeColor.value.warningColor};
          --u-info-color: ${useThemeColor.value.infoColor};
        }`
})
</script>
