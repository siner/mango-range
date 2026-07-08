import Link from 'next/link'

export default function Home() {
  return (
    <main style={{ padding: 32, display: 'grid', gap: 32 }}>
      <h1>Mango — Range component</h1>
      <ul>
        <li><Link href="/exercise1">Exercise 1 — Normal Range</Link></li>
        <li><Link href="/exercise2">Exercise 2 — Fixed Values</Link></li>
      </ul>
    </main>
  )
}