import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DateTimePicker } from '@/components/ui/DateTimePicker'
import { ErrorState } from '@/components/ui/ErrorState'
import { Gauge } from '@/components/ui/Gauge'
import { LanguageSelect } from '@/components/ui/LanguageSelect'
import { Select } from '@/components/ui/Select'
import { Sparkline } from '@/components/ui/Sparkline'
import { Tabs } from '@/components/ui/Tabs'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { Tooltip } from '@/components/ui/Tooltip'
import { LOCALE_STORAGE_KEY, THEME_STORAGE_KEY } from '@/lib/constants'
import { I18nProvider } from '@/lib/i18n'
import { ThemeProvider } from '@/lib/theme'

afterEach(() => {
  cleanup()
  localStorage.removeItem(LOCALE_STORAGE_KEY)
  localStorage.removeItem(THEME_STORAGE_KEY)
  document.documentElement.removeAttribute('lang')
  document.documentElement.removeAttribute('data-theme')
})

describe('Select', () => {
  it('omite opciones deshabilitadas y restaura el foco al confirmar o cancelar', async () => {
    const user = userEvent.setup()
    const change = vi.fn()
    render(
      <Select
        label="Zona"
        value="a"
        onChange={change}
        options={[
          { value: 'a', label: 'Áncash' },
          { value: 'b', label: 'Lima', disabled: true },
          { value: 'c', label: 'Cusco' },
        ]}
      />,
    )
    const trigger = screen.getByRole('button', { name: /Zona/ })
    await user.tab()
    await user.keyboard('{ArrowDown}')
    const listbox = screen.getByRole('listbox', { name: 'Zona' })
    expect(listbox).toHaveFocus()
    expect(screen.getByRole('option', { name: 'Lima' })).toHaveAttribute(
      'aria-disabled',
      'true',
    )

    await user.keyboard('{ArrowDown}')
    expect(listbox).toHaveAttribute(
      'aria-activedescendant',
      screen.getByRole('option', { name: 'Cusco' }).id,
    )
    await user.keyboard('{Enter}')
    expect(change).toHaveBeenCalledExactlyOnceWith('c')
    expect(trigger).toHaveFocus()

    await user.keyboard('{Enter}{End}{Escape}')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
    expect(change).toHaveBeenCalledTimes(1)
  })

  it('cierra con Tab y permite avanzar al siguiente control', async () => {
    const user = userEvent.setup()
    render(
      <>
        <Select
          label="Zona"
          value={null}
          onChange={vi.fn()}
          options={[{ value: 'a', label: 'Áncash' }]}
        />
        <button type="button">Después</button>
      </>,
    )
    await user.tab()
    await user.keyboard('{Enter}')
    await user.tab()
    expect(screen.getByRole('button', { name: 'Después' })).toHaveFocus()
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })
})

describe('Tabs', () => {
  it('vincula paneles con sus pestañas y navega sin enfocar pestañas deshabilitadas', async () => {
    const user = userEvent.setup()
    render(
      <Tabs
        label="Pronóstico"
        items={[
          { id: 'primera', label: 'Primera', content: 'Vista 1' },
          { id: 'segunda', label: 'Segunda', content: 'Vista 2', disabled: true },
          { id: 'tercera', label: 'Tercera', content: 'Vista 3' },
        ]}
      />,
    )
    await user.tab()
    await user.keyboard('{ArrowRight}')
    const third = screen.getByRole('tab', { name: 'Tercera', selected: true })
    const panel = screen.getByRole('tabpanel', { name: 'Tercera' })
    expect(third).toHaveFocus()
    expect(third).toHaveAttribute('aria-controls', panel.id)
    expect(panel).toHaveTextContent('Vista 3')
    expect(screen.getAllByRole('tabpanel')).toHaveLength(1)
  })
})

describe('DateTimePicker', () => {
  it('explora el cambio de mes sin seleccionar y devuelve ISO al confirmar', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const localDate = new Date(2026, 0, 31, 9, 15, 20)
    render(<DateTimePicker value={localDate.toISOString()} onChange={onChange} />)

    const january = screen.getByRole('grid', { name: /enero/i })
    within(january)
      .getByRole('button', { name: /31 de enero/i })
      .focus()
    await user.keyboard('{ArrowRight}')
    const february = screen.getByRole('grid', { name: /febrero/i })
    expect(within(february).getByRole('button', { name: /\b1 de febrero/i })).toHaveFocus()
    expect(onChange).not.toHaveBeenCalled()
    await user.keyboard('{Enter}')
    expect(onChange).toHaveBeenCalledExactlyOnceWith(
      new Date(2026, 1, 1, 9, 15, 20).toISOString(),
    )
  })

  it('ajusta horas y minutos con teclado y mantiene el tipo Date', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    function Example() {
      const [value, setValue] = useState(new Date(2026, 0, 31, 23, 58))
      return (
        <DateTimePicker
          value={value}
          onChange={(date: Date) => {
            setValue(date)
            onChange(date)
          }}
        />
      )
    }

    render(<Example />)
    screen.getByRole('spinbutton', { name: 'Hora' }).focus()
    await user.keyboard('{ArrowUp}{Home}')
    expect(onChange).toHaveBeenCalledExactlyOnceWith(new Date(2026, 0, 31, 0, 58))
    screen.getByRole('spinbutton', { name: 'Minuto' }).focus()
    await user.keyboard('{ArrowUp}{ArrowUp}')
    expect(onChange).toHaveBeenCalledTimes(2)
    expect(onChange).toHaveBeenLastCalledWith(new Date(2026, 0, 31, 0, 59))
  })
})

describe('Preferencias y estados visuales', () => {
  it('cambia y recuerda el idioma y el tema', async () => {
    const user = userEvent.setup()
    render(
      <I18nProvider>
        <ThemeProvider>
          <LanguageSelect />
          <ThemeToggle />
        </ThemeProvider>
      </I18nProvider>,
    )
    await user.click(screen.getByRole('button', { name: /cambiar idioma/i }))
    await user.click(screen.getByRole('option', { name: 'English' }))
    expect(document.documentElement.lang).toBe('en')
    expect(localStorage.getItem(LOCALE_STORAGE_KEY)).toBe('en')
    const theme = screen.getByRole('button', { name: /dark/i })
    expect(theme).toHaveAttribute('aria-pressed', 'true')
    await user.click(theme)
    expect(theme).toHaveAttribute('aria-pressed', 'false')
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')
  })

  it('relaciona el tooltip y ofrece una acción de reintento', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    render(
      <>
        <Tooltip content="Consulta el registro">
          <button type="button">Detalles</button>
        </Tooltip>
        <ErrorState title="Error de carga" message="Sin conexión" onRetry={onRetry} />
      </>,
    )
    expect(screen.getByRole('button', { name: 'Detalles' })).toHaveAccessibleDescription(
      'Consulta el registro',
    )
    expect(screen.getByRole('alert')).toHaveTextContent('Sin conexión')
    await user.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(onRetry).toHaveBeenCalledOnce()
  })

  it('acota el medidor y dibuja sin unir puntos separados por datos no válidos', () => {
    render(
      <>
        <Gauge value={120} />
        <Sparkline values={[0, 4, NaN, 2, 1]} label="Tendencia" />
      </>,
    )
    expect(screen.getByRole('meter', { name: 'Riesgo' })).toHaveAttribute(
      'aria-valuenow',
      '100',
    )
    expect(
      screen.getByRole('img', { name: 'Tendencia' }).querySelectorAll('polyline'),
    ).toHaveLength(2)
  })
})
