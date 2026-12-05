import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { LanguageSelect } from '@/components/ui/LanguageSelect'
import { LOCALE_STORAGE_KEY } from '@/lib/constants'
import { I18nProvider, useI18n } from './i18n'

function ForecastAge() {
  const { content, t } = useI18n()
  return <p>{t(content.shell.staleData, { hours: 2 })}</p>
}

afterEach(() => {
  cleanup()
  window.localStorage.removeItem(LOCALE_STORAGE_KEY)
  document.documentElement.lang = 'es'
  document.title = ''
})

describe('I18nProvider', () => {
  it('cambia y guarda el idioma al seleccionar una opción con el teclado', async () => {
    const user = userEvent.setup()
    render(
      <I18nProvider>
        <LanguageSelect />
        <ForecastAge />
      </I18nProvider>,
    )

    expect(screen.getByText('Pronóstico de hace 2 h')).toBeInTheDocument()
    const trigger = screen.getByRole('button', { name: /cambiar idioma/i })
    trigger.focus()
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('listbox')).toHaveFocus()
    await user.keyboard('e{Enter}')

    expect(screen.getByText('Forecast issued 2 h ago')).toBeInTheDocument()
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe('en')
    expect(document.documentElement.lang).toBe('en')
  })

  it('restaura la preferencia guardada sin perder los textos anidados', () => {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, 'qu')
    render(
      <I18nProvider>
        <ForecastAge />
      </I18nProvider>,
    )

    expect(screen.getByText(/2 ura ñawpaqpa/)).toBeInTheDocument()
  })
})
