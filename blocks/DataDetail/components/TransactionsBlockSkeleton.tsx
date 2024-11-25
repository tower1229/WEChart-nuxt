import { USkeleton } from '@/uComponents'
import './TransactionsBlockSkeleton.css'

export default defineComponent({
  render() {
    const flexNumberMap: Record<number, number> = {
      0: 3,
      1: 1,
      6: 1,
      7: 1
    }

    return (
      <div class="h-full relative overflow-hidden">
        {/* <div
          class="u-transaction-waiting-bar"
          style={{
            transform: `scaleX(${(100 - this.left) / 100})`
          }}
        ></div> */}

        {new Array(7).fill(undefined).map(row => (
          <div class="border-color-border flex border-t-1 p-4 gap-7 items-center">
            {new Array(8).fill(undefined).map((e, index) => (
              <USkeleton
                class={'h-3 '}
                style={{
                  flex: flexNumberMap[index] || 2
                }}
              ></USkeleton>
            ))}
          </div>
        ))}
      </div>
    )
  }
})
