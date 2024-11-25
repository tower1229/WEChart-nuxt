const generateTheme = (theme: string) => {
  return theme === 'dark'
    ? {
        primaryColor: '#FF9D00',
        primaryBg: '#473314',
        bodyColor: '#0f0f0f',
        bg1: '#000',
        bg2: '#202428',
        bg3: '#262626',
        bgDetailEmbed: '#191919',
        color1: '#fff',
        // color2: '#858E9B',
        color2: '#EAECEF',
        color3: '#FFFFFF80',
        color4: '#E5E5E5',
        colorBorder: '#2C313880',
        colorInputBorder: '#2C3138',
        colorHover: '#2B2F34',
        colorUp: '#7FD482',
        colorDown: '#EF6868',
        colorScrollbar: '#5F6672',
        errorColor: '#F82329',
        successColor: '#21B689',
        warningColor: '#F29F39',
        infoColor: '#6AE0CF'
      }
    : {
        primaryColor: '#FF9D00',
        primaryBg: '#FF9D0066',
        bodyColor: '#fff',
        bg1: '#F5F5F5',
        bg2: '#FAFAFA',
        bg3: '#ECECEC',
        bgDetailEmbed: '#FAFAFA',
        color1: '#000000',
        color2: '#282828',
        color3: '#515151',
        color4: '#1E2329',
        colorBorder: '#e0e0e0',
        colorInputBorder: '#e8e8ec',
        colorHover: '#FF9D0066',
        colorUp: '#A80300',
        colorDown: '#007003',
        colorScrollbar: '#dadada',
        errorColor: '#F82329',
        successColor: '#21B689',
        warningColor: '#F29F39',
        infoColor: '#6AE0CF'
      }
}

export const useColorOverrides = (themeValue?: string) =>
  useState('useThemeColor', () => {
    const globalConfig = useGlobalConfigStore()
    return generateTheme(themeValue || globalConfig.value.theme)
  })

export const useSwitchTheme = (themeValue?: 'dark' | 'light', holdCookie?: boolean) => {
  const globalConfig = useGlobalConfigStore()
  const useThemeColor = useColorOverrides()
  if (themeValue) {
    globalConfig.value.theme = themeValue
  } else {
    globalConfig.value.theme = globalConfig.value.theme === 'light' ? 'dark' : 'light'
  }
  if (!holdCookie) {
    const cookieTheme = useCookie<'dark' | 'light'>('cookieTheme')
    cookieTheme.value = globalConfig.value.theme
  }

  useThemeColor.value = generateTheme(globalConfig.value.theme)
}
