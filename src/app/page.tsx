import { getProducts } from '@/data/api'
import ProductListClient from '@/components/ProductListClient'

export default async function HomePage() {
  const products = await getProducts()
  return <ProductListClient products={products} />
}
