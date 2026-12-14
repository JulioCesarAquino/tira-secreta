import { afterEach, describe, expect, it, vi } from 'vitest'
import { withCurrentAddress } from './links'

describe('withCurrentAddress', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('troca o endereço antigo pelo atual e mantém o código do link', () => {
    vi.stubGlobal('window', { location: { origin: 'https://tirasecreta.site', pathname: '/' } })
    expect(withCurrentAddress('https://juliocesaraquino.github.io/tira-secreta/#/s/abc123')).toBe(
      'https://tirasecreta.site/#/s/abc123',
    )
  })

  it('não mexe em links sem #', () => {
    vi.stubGlobal('window', { location: { origin: 'https://tirasecreta.site', pathname: '/' } })
    expect(withCurrentAddress('https://exemplo.com/x')).toBe('https://exemplo.com/x')
  })
})
