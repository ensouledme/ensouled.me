import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Vitest is configured without `globals`, so RTL's automatic cleanup is not
// registered for us. Without this, renders accumulate across tests.
afterEach(() => {
  cleanup()
})
