import { Authorizer } from '@authorizerdev/authorizer-react'
import { Box, Snackbar, Alert } from '@mui/material'
import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCreateUserMutation } from '../features/gateway/gatewayAPI'

function setCookie(name, value, days = 7) {
  const expires = new Date(Date.now() + days * 864e5).toUTCString()
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`
}

function extractExpiresDays(response) {
  // look for common places: expires_in (seconds) in root, data, or result
  const secs = response?.expires_in || response?.data?.expires_in || response?.result?.expires_in
  if (!secs) return null
  // convert seconds to days (float), but ensure at least 1 minute if very small
  const seconds = Number(secs)
  if (Number.isNaN(seconds) || seconds <= 0) return null
  const days = seconds / 86400
  return days
}

export default () => {

    const navigate = useNavigate()
  const [createUser] = useCreateUserMutation()
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })

  const handleAccess = useCallback((response) => {
    console.log({ response })
    // response may contain access_token in different shapes; attempt common paths
    const token = response?.access_token
    const days = extractExpiresDays(response)
    if (token) {
      if (days) setCookie('authorizer', token, days)
      else setCookie('authorizer', token)
      navigate("/app/")
    }
  })

  const handleSignup = useCallback(async (response) => {
    // create user in gateway after signup
    try {
      console.log({response});
      const email = response?.user?.email || "test@gmail.com"
      const name = `${response?.user?.given_name?.trim()} ${response?.user?.family_name?.trim()}`
      const payload = {
        name,
        email,
        address: { address: response?.address || 'unknown' },
        phone: { phoneNumber: response?.user?.phone_number || 0 }
      }

      const res = await createUser(payload).unwrap()
      setSnackbar({ open: true, message: 'User created successfully', severity: 'success' })
      // continue handling token and redirect
      handleAccess(response)
    } catch (err) {
      console.error('create user failed', err)
      setSnackbar({ open: true, message: 'User creation failed', severity: 'error' })
      // still attempt to handle token if present
      handleAccess(response)
    }
  })

  return (
    <Box sx={{ maxWidth: 420, margin: '0 auto', mt: 6 }}>
       <Authorizer
        onLogin={handleAccess}
        onSignup={handleSignup}
      />
      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar(s => ({...s, open: false}))}>
        <Alert severity={snackbar.severity} onClose={() => setSnackbar(s => ({...s, open: false}))} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}
