'use client'

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en">
      <body>
        <main className="column">
          <p>something went wrong.</p>
          <p>
            <button type="button" onClick={reset}>
              try again
            </button>
          </p>
        </main>
      </body>
    </html>
  )
}
