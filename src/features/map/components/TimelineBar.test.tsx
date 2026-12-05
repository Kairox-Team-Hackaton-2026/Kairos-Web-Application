import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TimelineBar } from './TimelineBar'
import { I18nProvider } from '@/lib/i18n'

function wrap(ui: React.ReactNode) {
  return render(<I18nProvider>{ui}</I18nProvider>)
}

describe('TimelineBar keyboard', () => {
  it('responde a flechas', async () => {
    const user = userEvent.setup()
    const onIndexChange = vi.fn()
    wrap(
      <TimelineBar
        hours={[
          '2024-01-01T05:00:00.000Z',
          '2024-01-01T06:00:00.000Z',
          '2024-01-01T07:00:00.000Z',
        ]}
        levels={['bajo', 'medio', 'alto']}
        index={1}
        onIndexChange={onIndexChange}
        playing={false}
        onPlayingChange={() => {}}
        range="48h"
        onRangeChange={() => {}}
        speedMs={800}
        onSpeedChange={() => {}}
      />,
    )
    const group = screen.getByRole('group', { name: 'Línea de tiempo' })
    group.focus()
    await user.keyboard('{ArrowRight}')
    expect(onIndexChange).toHaveBeenCalledWith(2)
    await user.keyboard('{ArrowLeft}')
    expect(onIndexChange).toHaveBeenCalledWith(0)
  })
})
