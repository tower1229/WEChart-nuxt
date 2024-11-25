import type { GlobalThemeOverrides } from 'naive-ui'
import { NConfigProvider, darkTheme } from 'naive-ui'

export const UStyleProvider = defineComponent({
  name: 'UStyleProvider',
  setup(props, ctx) {
    const useThemeColor = useColorOverrides()
    const globalConfigStore = useGlobalConfigStore()
    const LardgeScreen = useLardgeScreen()

    const naiveThemeOverrides = computed<GlobalThemeOverrides>(() => ({
      common: {
        bodyColor: useThemeColor.value.bodyColor,
        primaryColor: useThemeColor.value.primaryColor,
        infoColor: useThemeColor.value.infoColor,
        successColor: useThemeColor.value.successColor,
        warningColor: useThemeColor.value.warningColor,
        errorColor: useThemeColor.value.errorColor,
        primaryColorHover: useThemeColor.value.primaryColor,
        primaryColorPressed: useThemeColor.value.primaryColor,
        successColorHover: useThemeColor.value.successColor,
        successColorPressed: useThemeColor.value.successColor,
        fontSizeSmall: !LardgeScreen.value ? '14px' : '12px',
        heightSmall: '24px'
      },
      Form: {
        asteriskColor: useThemeColor.value.errorColor,
        labelFontSizeLeftSmall: !LardgeScreen.value ? '14px' : '12px',
        feedbackFontSizeSmall: !LardgeScreen.value ? '14px' : '12px',
        feedbackHeightSmall: '18px'
      },
      Button: {
        borderRadiusSmall: '2px',
        borderRadiusTiny: '2px'
      },
      Input: {
        border: `1px solid ${useThemeColor.value.colorInputBorder}`,
        borderFocus: `1px solid ${useThemeColor.value.primaryColor}`,
        borderHover: `1px solid transparent`,
        borderWarning: `1px solid ${useThemeColor.value.warningColor}`,
        borderError: `1px solid ${useThemeColor.value.errorColor}`,
        borderDisabled: `1px solid ${useThemeColor.value.color3}`,
        placeholderColor: useThemeColor.value.color3,
        fontSizeSmall: !LardgeScreen.value ? '14px' : '12px',
        suffixTextColor: useThemeColor.value.color3
      },
      Scrollbar: {
        color: useThemeColor.value.colorScrollbar,
        colorHover: useThemeColor.value.primaryColor
      },
      InternalSelection: {
        borderHover: `1px solid transparent`,
        placeholderColor: useThemeColor.value.color2,
        textColor: 'inherit'
      },
      Tabs: {
        tabFontWeightActive: 700,
        tabPaddingMediumBar: '7px 0'
      },
      Dropdown: {
        optionColorActive: useThemeColor.value.colorHover
      },
      DataTable: {
        thColor: useThemeColor.value.bodyColor,
        thTextColor: useThemeColor.value.color3,
        tdColor: useThemeColor.value.bodyColor,
        tdTextColor: useThemeColor.value.color2,
        tdPaddingSmall: !LardgeScreen.value ? '12px 4px 12px 10px' : '10px 4px 10px 10px',
        fontSizeSmall: !LardgeScreen.value ? '14px' : '12px',
        borderColor: useThemeColor.value.colorBorder
      },
      Pagination: {
        itemColorActive: useThemeColor.value.primaryBg,
        itemTextColorActive: useThemeColor.value.primaryColor,
        itemColorHover: useThemeColor.value.primaryBg,
        itemColorActiveHover: useThemeColor.value.primaryBg
      },
      Popover: {
        boxShadow: 'none'
      },
      Switch: {
        railColorActive: useThemeColor.value.primaryColor
      }
    }))

    return () => (
      <NConfigProvider
        inline-theme-disabled
        themeOverrides={naiveThemeOverrides.value}
        theme={globalConfigStore.value.theme === 'dark' ? darkTheme : null}
      >
        {ctx.slots.default?.()}
      </NConfigProvider>
    )
  }
})
