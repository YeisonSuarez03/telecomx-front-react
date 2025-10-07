import { useAuthorizer } from '@authorizerdev/authorizer-react'
import { Person, PersonOff } from '@mui/icons-material'
import { Alert, Box, Button, CircularProgress, Fab, FormControl, FormGroup, InputLabel, OutlinedInput, Snackbar, Tooltip, Typography } from '@mui/material'
import React, { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { useGetUserByIdQuery, useReactivateUserMutation, useSuspendUserMutation, useUpdateUserMutation } from '../features/gateway/gatewayAPI'

export default function UserPage() {
  const { user } = useAuthorizer()
  const userId = user?.email // use email as id
  const { data, isLoading, error, refetch } = useGetUserByIdQuery(userId, { skip: !userId })
  const [updateUser] = useUpdateUserMutation()
  const [suspendUser] = useSuspendUserMutation()
  const [reactivateUser] = useReactivateUserMutation()
  const dispatch = useDispatch()
  const [form, setForm] = useState({
    userId: '',
    name: '',
    email: '',
    address: { city: '', country: '', address: '' },
    phone: { codeNumber: '', phoneNumber: '' }
  })
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })
  const [actionLoading, setActionLoading] = useState(false)

  useEffect(() => {
    if (data) {
      setForm({
        userId: data.userId || '',
        name: data.name || '',
        email: data.email || '',
        address: { ...data.address },
        phone: { ...data.phone }
      })
    }
  }, [data, dispatch])

  if (isLoading) return <Box sx={{ mt: 4, textAlign: 'center' }}><CircularProgress /></Box>
  if (error) return <Box sx={{ mt: 4, textAlign: 'center' }}><Alert severity="error">Failed to load user data</Alert></Box>

  const handleChange = (e) => {
    const { name, value } = e.target
    if (name.startsWith('address.')) {
      setForm(f => ({ ...f, address: { ...f.address, [name.split('.')[1]]: value } }))
    } else if (name.startsWith('phone.')) {
      setForm(f => ({ ...f, phone: { ...f.phone, [name.split('.')[1]]: value } }))
    } else {
      setForm(f => ({ ...f, [name]: value }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await updateUser({ id: userId, ...form }).unwrap()
      setSnackbar({ open: true, message: 'User updated successfully', severity: 'success' })
      refetch()
    } catch (err) {
      setSnackbar({ open: true, message: 'Update failed', severity: 'error' })
    }
  }

  const handleToggleUserStatus = async () => {
    if (!userId) return
    
    setActionLoading(true)
    try {
      if (!data?.suspended) {
        await suspendUser(userId).unwrap()
        setSnackbar({ open: true, message: 'User suspended successfully', severity: 'success' })
      } else {
        await reactivateUser(userId).unwrap()
        setSnackbar({ open: true, message: 'User reactivated successfully', severity: 'success' })
      }
      refetch()
    } catch (err) {
      setSnackbar({ open: true, message: 'Action failed', severity: 'error' })
    } finally {
      setActionLoading(false)
    }
  }

  const currentStatus = !data?.suspended ? 'Active' : 'Suspended'
  const nextStatus = !data?.suspended ? 'Suspended' : 'Active'
  const actionText = !data?.suspended ? 'Suspend' : 'Reactivate'

  return (
    <Box sx={{ maxWidth: 500, mx: 'auto', mt: 4, position: 'relative' }}>
      <Typography variant="h5" gutterBottom>User Profile</Typography>
      
      {/* Status indicator */}
      <Box sx={{ mb: 2, p: 2, bgcolor: !data?.suspended ? 'success.light' : 'error.light', borderRadius: 1 }}>
        <Typography variant="body2" color="white">
          Current Status: <strong>{currentStatus}</strong>
        </Typography>
        <Typography variant="body2" color="white">
          Next Action: <strong>{actionText}</strong> (will change to {nextStatus})
        </Typography>
      </Box>
      <form onSubmit={handleSubmit}>
        <FormGroup>
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel htmlFor="email">Email</InputLabel>
            <OutlinedInput
              id="email"
              name="email"
              label="Email"
              value={form.email}
              onChange={handleChange}
              disabled
            />
          </FormControl>
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel htmlFor="name">Name</InputLabel>
            <OutlinedInput
              id="name"
              name="name"
              label="Name"
              value={form.name}
              onChange={handleChange}
            />
          </FormControl>
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel htmlFor="address.city">City</InputLabel>
            <OutlinedInput
              id="address.city"
              name="address.city"
              label="City"
              value={form.address.city || ''}
              onChange={handleChange}
            />
          </FormControl>
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel htmlFor="address.country">Country</InputLabel>
            <OutlinedInput
              id="address.country"
              name="address.country"
              label="Country"
              value={form.address.country || ''}
              onChange={handleChange}
            />
          </FormControl>
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel htmlFor="address.address">Address</InputLabel>
            <OutlinedInput
              id="address.address"
              name="address.address"
              label="Address"
              value={form.address.address || ''}
              onChange={handleChange}
            />
          </FormControl>
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel htmlFor="phone.codeNumber">Phone Code</InputLabel>
            <OutlinedInput
              id="phone.codeNumber"
              name="phone.codeNumber"
              label="Phone Code"
              value={form.phone.codeNumber || ''}
              onChange={handleChange}
            />
          </FormControl>
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel htmlFor="phone.phoneNumber">Phone Number</InputLabel>
            <OutlinedInput
              id="phone.phoneNumber"
              name="phone.phoneNumber"
              label="Phone Number"
              value={form.phone.phoneNumber || ''}
              onChange={handleChange}
            />
          </FormControl>
          <Button type="submit" variant="contained" color="primary">Save</Button>
        </FormGroup>
      </form>

      {/* FAB Button for User Status Toggle */}
      <Tooltip title={`${actionText} User`}>
        <Fab
          color={!data?.suspended ? "error" : "success"}
          aria-label={actionText}
          onClick={handleToggleUserStatus}
          disabled={actionLoading}
          sx={{
            position: 'fixed',
            bottom: 16,
            right: 16,
          }}
        >
          {actionLoading ? (
            <CircularProgress size={24} color="inherit" />
          ) : !data?.suspended ? (
            <PersonOff />
          ) : (
            <Person />
          )}
        </Fab>
      </Tooltip>

      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar(s => ({...s, open: false}))}>
        <Alert severity={snackbar.severity} onClose={() => setSnackbar(s => ({...s, open: false}))} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}
