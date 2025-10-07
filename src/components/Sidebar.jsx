import React from 'react'
import { Drawer, List, ListItem, ListItemIcon, ListItemText } from '@mui/material'
import HomeIcon from '@mui/icons-material/Home'
import PersonIcon from '@mui/icons-material/Person'
import ReceiptIcon from '@mui/icons-material/Receipt'
import SwapHorizIcon from '@mui/icons-material/SwapHoriz'
import BuildIcon from '@mui/icons-material/Build'
import SupportAgentIcon from '@mui/icons-material/SupportAgent'
import { Link, useLocation } from 'react-router-dom'

const drawerWidth = 200
const headerHeight = 64 // default MUI AppBar height

const menu = [
  { label: 'Home', icon: <HomeIcon />, path: '/app' },
  { label: 'User', icon: <PersonIcon />, path: '/app/user' },
  { label: 'Billings', icon: <ReceiptIcon />, path: '/app/billings' },
  { label: 'Portability', icon: <SwapHorizIcon />, path: '/app/portability' },
  { label: 'Provisioning', icon: <BuildIcon />, path: '/app/provisioning' },
  { label: 'Support', icon: <SupportAgentIcon />, path: '/app/support' },
]

export default function Sidebar() {
  const location = useLocation()
  return (
    <Drawer
      variant="permanent"
      anchor="left"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          top: `${headerHeight}px`,
          height: `calc(100% - ${headerHeight}px)`
        },
      }}
      PaperProps={{ elevation: 2 }}
    >
      <List>
        {menu.map(item => (
          <ListItem button key={item.label} component={Link} to={item.path} selected={location.pathname === item.path}>
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} />
          </ListItem>
        ))}
      </List>
    </Drawer>
  )
}
