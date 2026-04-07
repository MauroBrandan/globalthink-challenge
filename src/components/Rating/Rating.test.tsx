import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import Rating from './Rating'

describe('Rating', () => {
  it('expone el rating como aria-label accesible', () => {
    render(<Rating rating={4.3} />)

    const el = screen.getByRole('img', { name: /rating 4\.3 de 5/i })
    expect(el).toBeInTheDocument()
    expect(screen.getByText('4.3')).toBeInTheDocument()
  })
})
