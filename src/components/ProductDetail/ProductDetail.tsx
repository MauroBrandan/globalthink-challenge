'use client'

import { useState } from 'react'
import Link from 'next/link'
import type { Product } from '@/types'
import { useCartStore } from '@/stores/cartStore'
import { useToastStore } from '@/stores/toastStore'
import { formatPrice } from '@/utils/formatPrice'
import ImageWithFallback from '@/components/shared/ImageWithFallback'
import Rating from '@/components/Rating/Rating'
import styles from './ProductDetail.module.css'

interface ProductDetailProps {
	product: Product
}

export default function ProductDetail({ product }: ProductDetailProps) {
	const addItem = useCartStore((state) => state.addItem)
	const showToast = useToastStore((state) => state.show)
	const [quantity, setQuantity] = useState(1)

	const handleBuy = () => {
		addItem(product, quantity)
		showToast(`${product.titulo} agregado al carrito`)
		setQuantity(1)
	}

	return (
		<div className={styles.container}>
			<Link href='/' className={styles.backLink}>
				← Volver
			</Link>

			<nav className={styles.breadcrumb} aria-label='Breadcrumb'>
				<Link href='/' className={styles.breadcrumbLink}>
					Inicio
				</Link>
				<span className={styles.breadcrumbSep} aria-hidden='true'>
					›
				</span>
				<span className={styles.breadcrumbLink}>{product.categoria}</span>
				<span className={styles.breadcrumbSep} aria-hidden='true'>
					›
				</span>
				<span className={styles.breadcrumbCurrent} aria-current='page'>
					{product.titulo}
				</span>
			</nav>

			<div className={styles.layout}>
				<div className={styles.imageWrapper}>
					<ImageWithFallback
						src={product.imagen}
						alt={product.titulo}
						fill
						sizes='(max-width: 768px) 100vw, 40vw'
						className={styles.image}
					/>
				</div>
				<div className={styles.info}>
					<h1 className={styles.title}>{product.titulo}</h1>
					<Rating rating={product.rating} />
					<p className={styles.price}>{formatPrice(product.precio)}</p>

					<div className={styles.buyRow}>
						<div
							className={styles.quantityControl}
							role='group'
							aria-label='Cantidad'
						>
							<button
								className={styles.qtyBtn}
								onClick={() => setQuantity((q) => Math.max(1, q - 1))}
								aria-label='Reducir cantidad'
								disabled={quantity === 1}
							>
								−
							</button>
							<span className={styles.qtyValue}>{quantity}</span>
							<button
								className={styles.qtyBtn}
								onClick={() => setQuantity((q) => q + 1)}
								aria-label='Aumentar cantidad'
							>
								+
							</button>
						</div>
						<button className={styles.buyBtn} onClick={handleBuy}>
							Comprar
						</button>
					</div>

					<div className={styles.description}>
						<h2 className={styles.descTitle}>Descripción</h2>
						<p className={styles.descText}>{product.descripcion}</p>
					</div>
				</div>
			</div>
		</div>
	)
}
