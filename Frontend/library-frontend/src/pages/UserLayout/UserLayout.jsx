import { Box, Toolbar, CircularProgress, Typography, Button } from "@mui/material";
import { Navigate, Outlet } from "react-router";
import UserSidebar from "./UserSidebar";
import Navbar from "./Navbar";
import { useEffect, useRef, useState } from "react";
import api from "../../config/api";
import i18n from "../../i18n";

const drawerWidth = 280;

const UserLayout = () => {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [authStatus, setAuthStatus] = useState("checking");
    const [retryCount, setRetryCount] = useState(0);
    const menuButtonRef = useRef(null);

    useEffect(() => {
        let active = true;

        const verifyAuthentication = async () => {
            const token = sessionStorage.getItem("jwt");

            if (!token) {
                if (active) setAuthStatus("unauthenticated");
                return;
            }

            try {
                // Validate the JWT with the backend.
                await api.get("/api/users/profile");

                if (!active) return;

                setAuthStatus("authenticated");

                // Load the user's saved language preference.
                try {
                    const { data } = await api.get("/api/users/preferences");

                    if (!active) return;

                    const languageMap = {
                        English: "en",
                        Tamil: "ta",
                        Hindi: "hi",
                    };

                    await i18n.changeLanguage(
                        languageMap[data.language] || "en"
                    );
                } catch (error) {
                    console.error(
                        "Failed to load saved language:",
                        error.response?.data || error.message
                    );
                }
            } catch (error) {
                if (!active) return;

                if (error.response?.status === 401) {
                    sessionStorage.removeItem("jwt");
                    setAuthStatus("unauthenticated");
                } else {
                    console.error(
                        "Authentication verification failed:",
                        error.response?.data || error.message
                    );
                    setAuthStatus("error");
                }
            }
        };

        verifyAuthentication();

        return () => {
            active = false;
        };
    }, [retryCount]);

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

    if (authStatus === "checking") {
        return (
            <Box
                sx={{
                    minHeight: "100vh",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 2,
                }}
            >
                <CircularProgress />
                <Typography>Verifying authentication...</Typography>
            </Box>
        );
    }

    if (authStatus === "unauthenticated") {
        return <Navigate to="/login" replace />;
    }

    if (authStatus === "error") {
        return (
            <Box
                sx={{
                    minHeight: "100vh",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 2,
                    p: 3,
                }}
            >
                <Typography variant="h6">
                    Unable to verify your login
                </Typography>

                <Typography color="text.secondary">
                    Please check your internet connection or try again.
                </Typography>

                <Button
                    variant="contained"
                    onClick={() => {
                        setAuthStatus("checking");
                        setRetryCount((count) => count + 1);
                    }}
                >
                    Retry
                </Button>
            </Box>
        );
    }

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
