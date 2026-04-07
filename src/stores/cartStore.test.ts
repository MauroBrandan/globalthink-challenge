import { beforeEach, describe, expect, it } from 'vitest'
import { useCartStore, getTotalPrice, getUniqueCount } from './cartStore'
import type { Product } from '@/types'

const makeProduct = (overrides: Partial<Product> = {}): Product => ({
  id: 1,
  titulo: 'Test Product',
  descripcion: 'desc',
  precio: 100,
  imagen: '/test.png',
  rating: 4.5,
  categoria: 'test',
  ...overrides,
})

describe('cartStore', () => {
  beforeEach(() => {
    useCartStore.setState({ items: [] })
  })

  it('addItem agrega un producto nuevo al carrito', () => {
    const product = makeProduct()

    useCartStore.getState().addItem(product)

    const { items } = useCartStore.getState()
    expect(items).toHaveLength(1)
    expect(items[0]).toEqual({ product, quantity: 1 })
  })

  it('addItem incrementa la cantidad si el producto ya existe', () => {
    const product = makeProduct()

    useCartStore.getState().addItem(product)
    useCartStore.getState().addItem(product, 2)

    const { items } = useCartStore.getState()
    expect(items).toHaveLength(1)
    expect(items[0].quantity).toBe(3)
  })

  it('removeItem elimina el producto del carrito', () => {
    const a = makeProduct({ id: 1 })
    const b = makeProduct({ id: 2, titulo: 'Otro' })
    useCartStore.getState().addItem(a)
    useCartStore.getState().addItem(b)

    useCartStore.getState().removeItem(1)

    const { items } = useCartStore.getState()
    expect(items).toHaveLength(1)
    expect(items[0].product.id).toBe(2)
  })

  it('selectores: getUniqueCount y getTotalPrice calculan bien', () => {
    useCartStore.getState().addItem(makeProduct({ id: 1, precio: 100 }), 2)
    useCartStore.getState().addItem(makeProduct({ id: 2, precio: 50 }), 1)

    const state = useCartStore.getState()
    expect(getUniqueCount(state)).toBe(2)
    expect(getTotalPrice(state)).toBe(250)
  })
})
