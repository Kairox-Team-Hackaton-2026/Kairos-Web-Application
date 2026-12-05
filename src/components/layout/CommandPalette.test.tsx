import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CommandPalette } from './CommandPalette'
import { I18nProvider } from '@/lib/i18n'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}))

vi.mock('@/lib/data-source', () => ({
  getDataSource: () => ({
    getPeaks: async () => [
      {
        id: 'alpamayo',
        name: 'Alpamayo',
        lat: -8.8,
        lon: -77.6,
        elevation_m: 5947,
        zone: 'CB',
        coords_status: 'pending_verification',
      },
    ],
    getDistricts: async () => [{ id: '1', name: 'Huaraz' }],
  }),
}))

describe('CommandPalette', () => {
  it('se cierra con Escape', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    const client = new QueryClient()
    render(
      <QueryClientProvider client={client}>
        <I18nProvider>
          <CommandPalette open onOpenChange={onOpenChange} />
        </I18nProvider>
      </QueryClientProvider>,
    )
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })
})
