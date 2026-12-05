'use client'

import { useState, useSyncExternalStore } from 'react'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { useI18n } from '@/lib/i18n'

type SpeechRecognitionLike = {
  lang: string
  continuous: boolean
  interimResults: boolean
  start: () => void
  stop: () => void
  onresult: ((ev: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null
  onerror: (() => void) | null
  onend: (() => void) | null
}

function getRecognitionConstructor() {
  if (typeof window === 'undefined') return null
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike
    webkitSpeechRecognition?: new () => SpeechRecognitionLike
  }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition
}

const subscribeToVoiceSupport = () => () => {}
const isVoiceSupported = () => Boolean(getRecognitionConstructor())
const isServerVoiceSupported = () => false

export function VoiceInput({ onText }: { onText: (text: string) => void }) {
  const { content } = useI18n()
  const { voice } = content.assistant
  const supported = useSyncExternalStore(
    subscribeToVoiceSupport,
    isVoiceSupported,
    isServerVoiceSupported,
  )
  const [listening, setListening] = useState(false)

  if (!supported) return null

  const toggle = () => {
    const Recognition = getRecognitionConstructor()
    if (!Recognition) return
    const rec = new Recognition()
    if (listening) {
      rec.stop()
      setListening(false)
      return
    }
    rec.lang = 'es-PE'
    rec.continuous = false
    rec.interimResults = false
    rec.onresult = (ev) => {
      const text = ev.results[0]?.[0]?.transcript
      if (text) onText(text)
      setListening(false)
    }
    rec.onerror = () => setListening(false)
    rec.onend = () => setListening(false)
    rec.start()
    setListening(true)
  }

  return (
    <Button
      type="button"
      variant={listening ? 'danger' : 'secondary'}
      size="sm"
      aria-label={listening ? voice.stop : voice.start}
      onClick={toggle}
    >
      <Icon name={listening ? 'stop-fill' : 'mic'} />
      {listening ? voice.listening : voice.label}
    </Button>
  )
}
