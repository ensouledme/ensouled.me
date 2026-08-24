'use client'

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="column">
      <p>something went wrong on this page.</p>
      <p>
        <button type="button" onClick={reset}>
          try again
        </button>
      </p>
    </main>
  )
}
