import React from 'react'
import { Container, Box, Typography } from '@mui/material'
import Authorizer from '../auth/Authorizer'

export default function PublicLayout() {
  return (
    <Container>
      <Box sx={{ textAlign: 'center', mt: 6 }}>
        <Typography variant="h4" gutterBottom>Welcome to TelecomX</Typography>
        <Typography variant="body1" gutterBottom>Sign in or create an account to continue.</Typography>
      </Box>
      <Authorizer />
    </Container>
  )
}
