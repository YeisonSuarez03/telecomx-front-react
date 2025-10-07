import React from 'react'
import { AuthorizerProvider as AProvider } from '@authorizerdev/authorizer-react'

const authorizerURL = import.meta.env.VITE_AUTHORIZER_URL

console.log({authorizerURL});
// Wrapper that reads VITE_AUTHORIZER_URL from env and provides to children
export default function AuthorizerProvider({ children }) {
  if (!authorizerURL) {
    console.warn('VITE_AUTHORIZER_URL is not set. Authorizer will be initialized with empty URL.')
  }

  return (
    <AProvider 
        config={{
            authorizerURL,
            redirectURL: window.location.origin,
        }}
    >
      {children}
    </AProvider>
  )
}
