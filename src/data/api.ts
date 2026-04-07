import type { Product } from '@/types'
import articles from '@/data/articles.json'

const products = articles as Product[]

const delay = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms))

export async function getProducts(): Promise<Product[]> {
  await delay(500)
  return products
}

export async function getProductById(id: number): Promise<Product | undefined> {
  await delay(300)
  return products.find((p) => p.id === id)
}
