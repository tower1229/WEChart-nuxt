import type { TradingView } from './public/charting_library/charting_library.d.ts'

declare global {
  interface Window {
    TradingView: {
      widget: TradingView.IChartWidgetApi
    }
  }
}
