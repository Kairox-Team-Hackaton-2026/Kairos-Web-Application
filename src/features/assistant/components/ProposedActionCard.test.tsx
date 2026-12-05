import { describe, expect, it } from 'vitest'
import { isAllowedAction } from './ProposedActionCard'
import type { ProposedAction } from '@/types/domain'

describe('ProposedActionCard', () => {
  it('ignora tipos no permitidos', () => {
    const bad = {
      type: 'delete_everything',
      label: 'x',
      payload: {},
    } as unknown as ProposedAction
    expect(isAllowedAction(bad)).toBe(false)
    expect(
      isAllowedAction({
        type: 'open_peak',
        label: 'Abrir',
        payload: { peak_id: 'x' },
      }),
    ).toBe(true)
  })
})
