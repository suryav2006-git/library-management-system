
import { Box, Toolbar } from "@mui/material";
import { Outlet } from "react-router";
import UserSidebar from "./UserSidebar";
import Navbar from "./Navbar";
import { useRef, useState } from "react";

const drawerWidth = 280;

const UserLayout = () => {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const menuButtonRef = useRef(null);

    const handleDrawerToggle = () => {
        if (sidebarOpen) {
            handleDrawerClose();
        } else {
            setSidebarOpen(true);
        }
    };

    const handleDrawerClose = () => {
        setSidebarOpen(false);
    };

    return (
        <Box
            sx={{
                display: "flex",
                minHeight: "100vh",
                bgcolor: "background.default",
                color: "text.primary",
            }}
        >

            <Navbar
                handleDrawerToggle={handleDrawerToggle}
                menuButtonRef={menuButtonRef}
            />

            <UserSidebar
                sidebarOpen={sidebarOpen}
                handleDrawerClose={handleDrawerClose}
                drawerWidth={drawerWidth}
                menuButtonRef={menuButtonRef}
            />

            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    width: sidebarOpen
                        ? { xs: "100%", md: `calc(100% - ${drawerWidth}px)` }
                        : "100%",
                    p: 2,
                    minHeight: "100vh",
                    transition: "width 0.3s ease",
                }}
            >
                <Toolbar />
                <Box>
                    <Outlet />
                </Box>
            </Box>

        </Box>
    );
};

export default UserLayout;
