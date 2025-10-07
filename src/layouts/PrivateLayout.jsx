import React, { useCallback, useEffect } from 'react'
import { useAuthorizer } from '@authorizerdev/authorizer-react'
import { Navigate, Outlet } from 'react-router-dom'
import { Container, Box, CircularProgress } from '@mui/material'
import Sidebar from '../components/Sidebar'
import { useDispatch } from 'react-redux'
import { setUserId, setPhone } from '../store/userSlice'
import { useGetUserByIdQuery } from '../features/gateway/gatewayAPI'

const cookieName = import.meta.env.VITE_AUTHORIZER_COOKIE_NAME

function getCookie(name) {
  if (typeof document === 'undefined') return null
  const match = document.cookie.split('; ').find(row => row.startsWith(name + '='))
  if (!match) return null
  const val = match.split('=').slice(1).join('=')
  try { return decodeURIComponent(val) } catch { return val }
}

export default function PrivateLayout() {

  const { user, loading, token, setToken } = useAuthorizer()
  const dispatch = useDispatch()
  const [cookieChecked, setCookieChecked] = React.useState(false)

  const { data, isLoading, error, refetch } = useGetUserByIdQuery(user?.email, { skip: !user?.email })

  const validateCookieToken = useCallback(() => {
    if(!!token) {
        setCookieChecked(true)
        return;
    }
    try {
      const cookie = getCookie(cookieName)
      if (cookie && !cookieChecked && !token) {
        // if setToken is available and there's no token yet, set it
          // setToken may be sync or return a promise
          setToken(cookie)
          setCookieChecked(true)
        }
    
    } catch (err) {
      console.error('PrivateLayout cookie check failed', err)
      setCookieChecked(true)
    }
  }, [token])

  // On mount, if there's an authorizer cookie and no token in hook, set it
  useEffect(() => {
    // only run in browser
    validateCookieToken()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  // Set userId in redux when user is available
  useEffect(() => {
    if (data?.userId) {
      dispatch(setUserId(data.userId))
    }
    if (data?.phone) {
      dispatch(setPhone(data.phone))
    }
  }, [data, dispatch])

  if (loading || !cookieChecked) {
    return (
    <div className='w-full h-full flex justify-center items-center'>
        <CircularProgress />
    </div>
    )
  }

  if (!user) {
    return <Navigate to="/" replace />
  }

  console.log({user, token});

  return (
    <Box sx={{ display: 'flex' }}>
      <Sidebar />
      <Container sx={{ flex: 1 }}>
        <Box sx={{ mt: 4 }}>
          <Outlet />
        </Box>
      </Container>
    </Box>
  )
}
