"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { logout } from "@/lib/firebase/auth";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  Avatar,
  Menu,
  MenuItem,
} from "@mui/material";
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  Description as DescriptionIcon,
  ShoppingCart as ShoppingCartIcon,
  Assessment as AssessmentIcon,
  Logout as LogoutIcon,
  Menu as MenuIcon,
} from "@mui/icons-material";

const drawerWidth = 240;

const menuItems = {
  admin: [
    { text: "Dashboard", href: "/dashboard/admin", icon: DashboardIcon },
    { text: "Leads", href: "/leads", icon: PeopleIcon },
    { text: "Quotations", href: "/quotations", icon: DescriptionIcon },
    { text: "Orders", href: "/orders", icon: ShoppingCartIcon },
    { text: "Performance", href: "/performance", icon: AssessmentIcon },
  ],
  manager: [
    { text: "Dashboard", href: "/dashboard/manager", icon: DashboardIcon },
    { text: "Leads", href: "/leads", icon: PeopleIcon },
    { text: "Quotations", href: "/quotations", icon: DescriptionIcon },
    { text: "Orders", href: "/orders", icon: ShoppingCartIcon },
    { text: "Performance", href: "/performance", icon: AssessmentIcon },
  ],
  sales_executive: [
    { text: "Dashboard", href: "/dashboard/sales", icon: DashboardIcon },
    { text: "My Leads", href: "/leads", icon: PeopleIcon },
    { text: "My Quotations", href: "/quotations", icon: DescriptionIcon },
    { text: "My Orders", href: "/orders", icon: ShoppingCartIcon },
  ],
};

export default function Layout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const router = useRouter();
  const pathname = usePathname();
  const { currentUser } = useAuth();

  if (!currentUser || pathname === "/login" || pathname === "/forgot-password") {
    return <>{children}</>;
  }

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  const items = menuItems[currentUser.role] || menuItems.sales_executive;

  const drawer = (
    <Box>
      <Toolbar>
        <Typography variant="h6" noWrap component="div">
          AngiaRX Salles
        </Typography>
      </Toolbar>
      <List>
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <ListItem key={item.text} disablePadding>
              <ListItemButton
                selected={isActive}
                onClick={() => {
                  router.push(item.href);
                  setMobileOpen(false);
                }}
              >
                <ListItemIcon>
                  <Icon />
                </ListItemIcon>
                <ListItemText primary={item.text} />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: "flex" }}>
      <AppBar
        position="fixed"
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
        }}
      >
        <Toolbar>
          <Button
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { sm: "none" } }}
          >
            <MenuIcon />
          </Button>
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
            Sales Tracking System
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Avatar sx={{ width: 32, height: 32, bgcolor: "secondary.main" }}>
              {currentUser.name?.[0]?.toUpperCase() || currentUser.email?.[0]?.toUpperCase()}
            </Avatar>
            <Button color="inherit" onClick={handleMenuClick}>
              {currentUser.name || currentUser.email}
            </Button>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
            >
              <MenuItem onClick={handleLogout}>
                <ListItemIcon>
                  <LogoutIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText>Logout</ListItemText>
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>
      <Box
        component="nav"
        sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true,
          }}
          sx={{
            display: { xs: "block", sm: "none" },
            "& .MuiDrawer-paper": {
              boxSizing: "border-box",
              width: drawerWidth,
            },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: "none", sm: "block" },
            "& .MuiDrawer-paper": {
              boxSizing: "border-box",
              width: drawerWidth,
            },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { sm: `calc(100% - ${drawerWidth}px)` },
        }}
      >
        <Toolbar />
        {children}
      </Box>
    </Box>
  );
}

