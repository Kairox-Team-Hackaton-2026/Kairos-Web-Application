import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CompareSlider } from './CompareSlider'
import { I18nProvider } from '@/lib/i18n'

describe('CompareSlider keyboard', () => {
  it('mueve con flechas', async () => {
    const user = userEvent.setup()
    const onRatioChange = vi.fn()
    render(
      <I18nProvider>
        <CompareSlider onRatioChange={onRatioChange} />
      </I18nProvider>,
    )
    const slider = screen.getByRole('slider')
    slider.focus()
    await user.keyboard('{ArrowRight}')
    expect(onRatioChange).toHaveBeenCalled()
    const last = onRatioChange.mock.calls.at(-1)?.[0] as number
    expect(last).toBeGreaterThan(0.5)
  })
})
