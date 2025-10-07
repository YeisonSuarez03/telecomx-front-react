import React, { useMemo } from 'react'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import AuthorizerProvider from './auth/AuthorizerProvider'
import PublicLayout from './layouts/PublicLayout'
import PrivateLayout from './layouts/PrivateLayout'
import Home from './pages/Home'
import UserPage from './pages/UserPage'
import { AppBar, Toolbar, Typography, Box, Button, Avatar, Tooltip } from '@mui/material'
import { useAuthorizer } from '@authorizerdev/authorizer-react'
import BillingsPage from './pages/BillingsPage'
import ProvisioningPage from './pages/ProvisioningPage'
import SupportPage from './pages/SupportPage'
import PortabilityPage from './pages/PortabilityPage'

function NavBar() {
  const { user, logout } = useAuthorizer()

  const userFirstLetter = useMemo(() => {
    return (!user?.picture && !user?.avatar) && (
                  (user?.name || user?.email || 'U')
                    .split(' ')
                    .map(n => n[0])
                    .slice(0,2)
                    .join('')
                    .toUpperCase()
                )
  }, [user])

  return (
    <AppBar position="sticky">
      <Toolbar>
        <Typography sx={{ flex: 1 }} variant="h6">TelecomX Demo</Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {/* <Button color="inherit" component={Link} to="/">Home</Button> */}
          {user && (
            <Tooltip title={user?.email || user?.name || ''}>
              <Avatar
                src={user?.picture || user?.avatar}
                alt={user?.name || user?.email || 'User'}
                sx={{ width: 32, height: 32 }}
              >
                {userFirstLetter}
              </Avatar>
            </Tooltip>
          )}
          {!user && <Button color="inherit" component={Link} to="/">Sign in</Button>}
          {user && <Button color="inherit" onClick={() => logout()}>Sign out</Button>}
        </Box>
      </Toolbar>
    </AppBar>
  )
}

export default function App() {
  return (
    <AuthorizerProvider>
      <BrowserRouter>
        <NavBar />
        <Routes>
          <Route path="/" element={<PublicLayout />}  />
          <Route path="/app" element={<PrivateLayout />} >
            <Route index element={<Home />} />
            <Route path="user" element={<UserPage />} />
            <Route path="billings" element={<BillingsPage />} />
            <Route path="provisioning" element={<ProvisioningPage />} />
            <Route path="support" element={<SupportPage />} />
            <Route path="portability" element={<PortabilityPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthorizerProvider>
  )
}
