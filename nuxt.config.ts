// https://nuxt.com/docs/api/configuration/nuxt-config

export default defineNuxtConfig({
  app: {
    head: {
      script: [
        { src: '/charting_library/charting_library/charting_library.standalone.js' },
        { src: 'https://www.googletagmanager.com/gtag/js?id=G-NCCCPKN4Q5', async: true }
      ]
    }
  },
  build: {
    transpile:
      process.env.NODE_ENV === 'production'
        ? ['naive-ui', 'vueuc', '@css-render/vue3-ssr', '@juggle/resize-observer']
        : ['@juggle/resize-observer']
  },
  // nitro: {
  //   routeRules: {
  //     '/api/**': {
  //       proxy: 'https://wechart.io/api/**'
  //     }
  //   }
  // },
  vite: {
    server: {
      proxy: {
        '/api': 'https://d.wechart.io'
      }
    },
    optimizeDeps: {
      include:
        process.env.NODE_ENV === 'development'
          ? ['naive-ui', 'vueuc', 'date-fns-tz/esm/formatInTimeZone']
          : []
    }
  },
  modules: ['nuxt-icons', 'nuxt-windicss', '@pinia/nuxt', 'dayjs-nuxt', '@nuxt/devtools'],
  dayjs: {
    plugins: ['duration', 'utc']
  },
  css: ['assets/styles/index.css', 'assets/styles/font.css'],
  devtools: {
    // Enable devtools (default: true)
    enabled: true
  }
})
