import CartIcon from './CartIcon'
import ThemeToggle from '@/components/ThemeToggle/ThemeToggle'
import styles from './Header.module.css'
import Link from 'next/link'

export default function Header() {
	return (
		<header className={styles.header}>
			<div className={styles.inner}>
				<div className={styles.logo}>
					<Link href='/'>
						<span className={styles.logoBrand}>
							Global<span className={styles.logoAccent}>Think</span>
						</span>
						<span className={styles.logoTag}>Marketplace</span>
					</Link>
				</div>
				<div className={styles.actions}>
					<ThemeToggle />
					<CartIcon />
				</div>
			</div>
		</header>
	)
}
