import React from 'react'
import { useAuthorizer } from '@authorizerdev/authorizer-react'
import { useSelector } from 'react-redux'
import { useGetUserByIdQuery } from '../features/gateway/gatewayAPI'
import { 
  Typography, 
  Box, 
  Paper, 
  Grid, 
  Card, 
  CardContent, 
  CardActions, 
  Button,
  Avatar,
  Chip,
  Divider
} from '@mui/material'
import { 
  Phone, 
  Receipt, 
  Build, 
  Support, 
  Person 
} from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'

export default function Home() {
  const { user } = useAuthorizer()
  const userId = user?.email
  const { data: userData } = useGetUserByIdQuery(userId, { skip: !userId })
  const navigate = useNavigate()

  const displayName = userData?.name || user?.name || user?.email || 'User'
  const userInitials = displayName.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()

  const services = [
    {
      title: 'Billings',
      description: 'Manage your invoices and payment history',
      icon: <Receipt />,
      color: 'primary',
      path: '/app/billings'
    },
    {
      title: 'Provisioning',
      description: 'Request new services and manage activations',
      icon: <Build />,
      color: 'secondary',
      path: '/app/provisioning'
    },
    {
      title: 'Portability',
      description: 'Transfer your number between operators',
      icon: <Phone />,
      color: 'success',
      path: '/app/portability'
    },
    {
      title: 'Support',
      description: 'Get help with your services and technical issues',
      icon: <Support />,
      color: 'warning',
      path: '/app/support'
    }
  ]

  return (
    <Box sx={{ p: 3 }}>
      {/* Welcome Section */}
      <Paper 
        elevation={3} 
        sx={{ 
          p: 4, 
          mb: 4, 
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          borderRadius: 3
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Avatar
            sx={{ 
              width: 80, 
              height: 80, 
              mr: 3, 
              bgcolor: 'rgba(255,255,255,0.2)',
              fontSize: '2rem',
              fontWeight: 'bold'
            }}
          >
            {userInitials}
          </Avatar>
          <Box>
            <Typography variant="h3" component="h1" sx={{ fontWeight: 'bold', mb: 1 }}>
              Welcome {displayName}!
            </Typography>
            <Typography variant="h6" sx={{ opacity: 0.9 }}>
              Start using all the services TelecomX can provide you!
            </Typography>
          </Box>
        </Box>
        
        <Divider sx={{ bgcolor: 'rgba(255,255,255,0.3)', my: 2 }} />
        
        <Typography variant="body1" sx={{ opacity: 0.95, maxWidth: 600 }}>
          Your one-stop platform for managing telecommunications services. 
          Access billing information, request new services, handle number portability, 
          and get support whenever you need it.
        </Typography>
      </Paper>

      {/* Services Grid */}
      <Typography variant="h4" component="h2" sx={{ mb: 3, fontWeight: 'bold' }}>
        Available Services
      </Typography>
      
      <Grid container gridAutoColumns={4} spacing={3}>
        {services.map((service, index) => (
          <Grid item xs={12} sm={3} md={3}  key={index}>
            <Card 
              style={{maxWidth: 200, width: "100%"}}
              sx={{ 
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 6
                }
              }}
            >
              <CardContent sx={{ flexGrow: 1, textAlign: 'center' }}>
                <Box 
                  sx={{ 
                    display: 'inline-flex',
                    p: 2,
                    borderRadius: '50%',
                    bgcolor: `${service.color}.light`,
                    color: `${service.color}.contrastText`,
                    mb: 2
                  }}
                >
                  {React.cloneElement(service.icon, { sx: { fontSize: '2rem' } })}
                </Box>
                
                <Typography variant="h5" component="h3" sx={{ fontWeight: 'bold', mb: 1 }}>
                  {service.title}
                </Typography>
                
                <Typography variant="body2" color="text.secondary">
                  {service.description}
                </Typography>
              </CardContent>
              
              <CardActions sx={{ pt: 0 }}>
                <Button 
                  fullWidth 
                  variant="contained" 
                  color={service.color}
                  onClick={() => navigate(service.path)}
                  sx={{ fontWeight: 'bold' }}
                >
                  Access Service
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Quick Stats or Status */}
      <Box sx={{ mt: 4 }}>
        <Typography variant="h5" component="h3" sx={{ mb: 2, fontWeight: 'bold' }}>
          Your Account Status
        </Typography>
        
        <Paper sx={{ p: 2, bgcolor: 'grey.50' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Chip 
              icon={<Person />}
              label={userData?.suspended ? 'Suspended' : 'Active'}
              color={userData?.suspended ? 'error' : 'success'}
              variant="outlined"
              className='cursor-pointer'
              onClick={() => navigate('/app/user')}
            />
            <Typography variant="body2" color="text.secondary">
              {userData?.suspended 
                ? 'Your account is currently suspended. Contact support for assistance.'
                : 'Your account is active and ready to use all services.'
              }
            </Typography>
          </Box>
        </Paper>
      </Box>
    </Box>
  )
}
