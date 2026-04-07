import { getProducts, getProductById } from '@/data/api'
import { notFound } from 'next/navigation'
import ProductDetail from '@/components/ProductDetail/ProductDetail'
import type { Metadata } from 'next'

export async function generateStaticParams() {
  const products = await getProducts()
  return products.map((p) => ({ id: String(p.id) }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const product = await getProductById(Number(id))
  if (!product) return { title: 'Producto no encontrado' }
  return { title: product.titulo, description: product.descripcion }
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const product = await getProductById(Number(id))
  if (!product) notFound()
  return <ProductDetail product={product} />
}
