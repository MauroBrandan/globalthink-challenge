import styles from './Footer.module.css'

export default function Footer() {
	return (
		<footer className={styles.footer}>
			<div className={styles.inner}>
				<p className={styles.text}>
					Dev by{' '}
					<a
						href='https://maurobrandan.com'
						target='_blank'
						rel='noopener noreferrer'
						className={styles.link}
					>
						Mauro Brandan
					</a>{' '}
					<span>🚀</span>
				</p>
			</div>
		</footer>
	)
}
