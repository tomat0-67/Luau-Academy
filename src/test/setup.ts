import '@testing-library/jest-dom/vitest'

import { configureTestStorage } from '../storage/local'

if (typeof window !== 'undefined') configureTestStorage(window.localStorage)
