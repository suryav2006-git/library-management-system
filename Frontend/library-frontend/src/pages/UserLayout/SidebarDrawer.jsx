
import { Logout, MenuBook } from '@mui/icons-material';
import {
    Avatar,
    Box,
    Divider,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    Tooltip,
    Typography
} from '@mui/material';

import { alpha } from '@mui/material/styles';
import { useLocation, useNavigate } from 'react-router';
import { navigationItems, secondaryItems } from './NavigationItems';
import { isActive } from './util';
import { useAppTheme } from "../../theme/ThemeContext";

const SidebarDrawer = ({ onNavigate }) => {

    const location = useLocation();
    const navigate = useNavigate();

    const { mode } = useAppTheme();
    const isDark = mode === "dark";

    const handleChangePath = (path) => {
        navigate(path);
        onNavigate?.();
    };

    const handleLogout = () => {
        navigate("/login");
        onNavigate?.();
    };

    const sidebarTextColor = isDark ? "#ffffff" : "#1e293b";
    const secondaryTextColor = isDark
        ? "rgba(255,255,255,0.7)"
        : "#64748b";

    const sidebarBackground = isDark
        ? "linear-gradient(180deg, #1e293b 0%, #0f172a 100%)"
        : "#ffffff";

    return (
        <Box
            sx={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                background: sidebarBackground,
                color: sidebarTextColor,
                position: "relative",
                overflow: "hidden",
                borderRight: isDark ? "none" : "1px solid #e2e8f0",

                '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '300px',
                    background: isDark
                        ? 'radial-gradient(circle at 50%, rgba(99, 102, 241, 0.15) 0%, transparent 100%)'
                        : 'radial-gradient(circle at 50%, rgba(124, 58, 237, 0.08) 0%, transparent 100%)',
                    pointerEvents: 'none',
                },
            }}
        >

            {/* Logo */}
            <Box
                sx={{
                    p: 3,
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                    position: "relative",
                    zIndex: 1,
                }}
            >
                <Avatar
                    sx={{
                        width: 48,
                        height: 48,
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        fontWeight: 'bold',
                        fontSize: '1.3rem',
                        boxShadow: '0 8px 24px rgba(102, 126, 234, 0.4)',
                    }}
                >
                    <MenuBook />
                </Avatar>

                <Box>
                    <Typography
                        variant="h6"
                        sx={{
                            color: sidebarTextColor,
                            letterSpacing: 0.5,
                            fontWeight: 700,
                        }}
                    >
                        Library
                    </Typography>

                    <Typography
                        variant="caption"
                        sx={{
                            color: secondaryTextColor,
                            opacity: 0.8,
                            fontWeight: 500,
                            letterSpacing: 1,
                            textTransform: 'uppercase',
                        }}
                    >
                        LibraryHub
                    </Typography>
                </Box>
            </Box>

            <List sx={{ flexGrow: 1, position: "relative", zIndex: 1 }}>

                {/* Main Navigation Items */}
                {navigationItems.map((item) => {
                    const active = isActive(item.path, location);

                    return (
                        <ListItem key={item.path} disablePadding sx={{ px: 1 }}>
                            <Tooltip title={item.description} placement="right">
                                <ListItemButton
                                    onClick={() => handleChangePath(item.path)}
                                    sx={{
                                        borderRadius: 2.5,
                                        py: 1.5,
                                        px: 2,
                                        color: sidebarTextColor,
                                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                        position: 'relative',

                                        bgcolor: active
                                            ? alpha('#6366f1', isDark ? 0.25 : 0.12)
                                            : 'transparent',

                                        border: active
                                            ? '1px solid rgba(99, 102, 241, 0.3)'
                                            : '1px solid transparent',

                                        '&:hover': {
                                            bgcolor: active
                                                ? alpha('#6366f1', isDark ? 0.3 : 0.18)
                                                : isDark
                                                    ? 'rgba(255, 255, 255, 0.05)'
                                                    : 'rgba(99, 102, 241, 0.06)',
                                            transform: 'translateX(6px)',
                                            border: isDark
                                                ? '1px solid rgba(255, 255, 255, 0.08)'
                                                : '1px solid rgba(99, 102, 241, 0.15)',
                                        },

                                        '&::before': active ? {
                                            content: '""',
                                            position: 'absolute',
                                            left: 0,
                                            top: '50%',
                                            transform: 'translateY(-50%)',
                                            width: 4,
                                            height: '70%',
                                            borderRadius: '0 4px 4px 0',
                                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                        } : {},
                                    }}
                                >
                                    <ListItemIcon
                                        sx={{
                                            minWidth: 48,
                                            color: active
                                                ? '#818cf8'
                                                : secondaryTextColor,
                                        }}
                                    >
                                        {item.icon}
                                    </ListItemIcon>

                                    {item.title}
                                </ListItemButton>
                            </Tooltip>
                        </ListItem>
                    );
                })}

                <Divider
                    sx={{
                        borderColor: isDark
                            ? 'rgba(255, 255, 255, 0.08)'
                            : '#e2e8f0',
                        mx: 2,
                        my: 1,
                    }}
                />

                {/* Secondary Navigation Items */}
                {secondaryItems.map((item) => {
                    const active = isActive(item.path, location);

                    return (
                        <ListItem key={item.path} disablePadding sx={{ px: 1 }}>
                            <Tooltip title={item.title} placement="right">
                                <ListItemButton
                                    onClick={() => handleChangePath(item.path)}
                                    sx={{
                                        borderRadius: 2.5,
                                        py: 1.5,
                                        px: 2,
                                        color: sidebarTextColor,
                                        transition: 'all 0.3s ease',

                                        bgcolor: active
                                            ? alpha('#6366f1', isDark ? 0.25 : 0.12)
                                            : 'transparent',

                                        border: active
                                            ? '1px solid rgba(99, 102, 241, 0.3)'
                                            : '1px solid transparent',

                                        '&:hover': {
                                            bgcolor: isDark
                                                ? 'rgba(255, 255, 255, 0.05)'
                                                : 'rgba(99, 102, 241, 0.06)',
                                            transform: 'translateX(6px)',
                                        },
                                    }}
                                >
                                    <ListItemIcon
                                        sx={{
                                            minWidth: 48,
                                            color: active
                                                ? '#818cf8'
                                                : secondaryTextColor,
                                        }}
                                    >
                                        {item.icon}
                                    </ListItemIcon>

                                    {item.title}
                                </ListItemButton>
                            </Tooltip>
                        </ListItem>
                    );
                })}

            </List>

            {/* Logout Button */}
            <Box sx={{ p: 2, position: "relative", zIndex: 1 }}>
                <ListItemButton
                    onClick={handleLogout}
                    sx={{
                        borderRadius: 2.5,
                        py: 1.5,
                        px: 2,
                        background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.15) 0%, rgba(220, 38, 38, 0.15) 100%)',
                        border: '1px solid rgba(239, 68, 68, 0.2)',
                        transition: 'all 0.3s ease',
                        "&:hover": {
                            background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.25) 0%, rgba(220, 38, 38, 0.25) 100%)',
                            border: '1px solid rgba(239, 68, 68, 0.4)',
                            transform: 'translateY(-2px)',
                            boxShadow: '0 8px 24px rgba(239, 68, 68, 0.25)',
                        },
                    }}
                >
                    <ListItemIcon
                        sx={{
                            minWidth: 48,
                            color: "#f87171",
                        }}
                    >
                        <Logout />
                    </ListItemIcon>

                    <Typography sx={{ color: "#f87171" }}>
                        Logout
                    </Typography>
                </ListItemButton>

                <Typography
                    sx={{
                        pt: 2,
                        fontSize: 11,
                        color: secondaryTextColor,
                        opacity: 0.6,
                    }}
                >
                    © 2026 SURYA. ALL RIGHTS RESERVED
                </Typography>
            </Box>

        </Box>
    );
};

export default SidebarDrawer;
