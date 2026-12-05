import { es } from './locales/es'
import { qu } from './locales/qu'

/** Preguntas por defecto en español; cada locale conserva el mismo orden. */
export const suggestedQuestions = es.assistant.suggestedQuestions
export const suggestedQuestionsQu = qu.assistant.suggestedQuestions

export { es, es as copy } from './locales/es'
export {
  contents,
  DEFAULT_LOCALE,
  formatMessage,
  isLocale,
  languageOptions,
} from './locales'
export type { AppContent, LanguageOption, Locale } from './locales'
