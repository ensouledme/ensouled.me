import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="column">
      <p>this page does not exist.</p>
      <p>
        <Link href="/">back to home</Link>
      </p>
    </main>
  )
}
