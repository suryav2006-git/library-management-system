
import MenuIcon from "@mui/icons-material/Menu";
import {
    AppBar,
    Avatar,
    Box,
    IconButton,
    Toolbar,
    Tooltip,
    Typography
} from "@mui/material";

import { useLocation } from "react-router";
import { navigationItems } from './NavigationItems';
import { isActive } from './util';

import SearchIcon from '@mui/icons-material/Search';
import { Notifications } from '@mui/icons-material';
import ContrastIcon from '@mui/icons-material/Contrast';

import { useAppTheme } from "../../theme/ThemeContext";

const drawerWidth = 280;

const user = {
    fullName: "John Doe",
    profilePicture: "https://randomuser.me/api/portraits/men/75.jpg"
};

const Navbar = ({ handleDrawerToggle, menuButtonRef }) => {
    const location = useLocation();

    // Get current theme and toggle function
    const { mode, toggleTheme } = useAppTheme();

    return (
        <AppBar
            position='fixed'
            sx={{
                width: { md: `calc(100% - ${drawerWidth}px)` },
                ml: { md: `${drawerWidth}px` },
                bgcolor: 'background.paper',
                color: 'text.primary',
                boxShadow: "0 1px 3px rgba(0, 0, 0, 0.08)"
            }}
        >
            <Toolbar>
                <IconButton
                    ref={menuButtonRef}
                    color="inherit"
                    edge="start"
                    aria-label="toggle navigation menu"
                    onClick={handleDrawerToggle}
                    sx={{ mr: 2 }}
                >
                    <MenuIcon />
                </IconButton>

                <Typography
                    variant='h6'
                    noWrap
                    component="div"
                    sx={{
                        flexGrow: 1,
                        fontWeight: 600,
                        color: 'text.primary'
                    }}
                >
                    {navigationItems.find(
                        (item) => isActive(item.path, location)
                    )?.title || "Dashboard"}
                </Typography>

                <Tooltip title="Search">
                    <IconButton color="inherit">
                        <SearchIcon />
                    </IconButton>
                </Tooltip>

                <IconButton color="inherit">
                    <Notifications />
                </IconButton>

                {/* Dark / Light Theme Toggle */}
                <Tooltip
                    title={mode === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
                >
                    <IconButton
                        color="inherit"
                        onClick={toggleTheme}
                        sx={{ ml: 1 }}
                    >
                        <ContrastIcon />
                    </IconButton>
                </Tooltip>

                <Tooltip title="Profile">
                    <IconButton sx={{ ml: 1 }}>
                        <Avatar
                            src={user?.profilePicture}
                            sx={{ width: 36, height: 36 }}
                        >
                            {user?.fullName?.charAt(0)}
                        </Avatar>
                    </IconButton>
                </Tooltip>
            </Toolbar>
        </AppBar>
    );
};

export default Navbar;
