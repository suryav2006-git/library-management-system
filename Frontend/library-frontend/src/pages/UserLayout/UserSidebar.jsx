
import { Box, Drawer } from "@mui/material";
import SidebarDrawer from "./SidebarDrawer";

const UserSidebar = ({
    sidebarOpen,
    handleDrawerClose,
    drawerWidth,
    menuButtonRef
}) => {
    return (
        <Box component="nav">

            {/* Mobile and Desktop Drawer */}
            <Drawer
                variant="temporary"
                open={sidebarOpen}
                onClose={handleDrawerClose}
                ModalProps={{
                    keepMounted: true,
                }}
                slotProps={{
                    transition: {
                        onExited: () => {
                            menuButtonRef.current?.focus();
                        },
                    },
                }}
                sx={{
                    "& .MuiDrawer-paper": {
                        boxSizing: "border-box",
                        width: drawerWidth,
                        border: "none",
                    },
                }}
            >
                <SidebarDrawer onNavigate={handleDrawerClose} />
            </Drawer>

        </Box>
    );
};

export default UserSidebar;
