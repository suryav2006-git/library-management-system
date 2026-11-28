
import { useNavigate } from "react-router";
import {
    Box,
    Button,
    Typography,
    Paper,
} from "@mui/material";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import { useAppTheme } from "../../theme/ThemeContext";

const Login = () => {
    const navigate = useNavigate();
    const { mode } = useAppTheme();

    const isDark = mode === "dark";

    return (
        <Box
            sx={{
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: isDark
                    ? "linear-gradient(135deg, #0f172a, #312e81)"
                    : "linear-gradient(135deg, #e0e7ff, #ede9fe)",
                padding: 2,
            }}
        >
            <Paper
                elevation={isDark ? 4 : 8}
                sx={{
                    width: "100%",
                    maxWidth: 420,
                    padding: 5,
                    borderRadius: 4,
                    textAlign: "center",
                    bgcolor: "background.paper",
                    color: "text.primary",
                    border: isDark
                        ? "1px solid #334155"
                        : "none",
                }}
            >
                <MenuBookIcon
                    sx={{
                        fontSize: 55,
                        color: "primary.main",
                        mb: 2,
                    }}
                />

                <Typography
                    variant="h4"
                    fontWeight="bold"
                    color="text.primary"
                >
                    LibraryHub
                </Typography>

                <Typography
                    color="text.secondary"
                    sx={{ mt: 2 }}
                >
                    You have been logged out successfully.
                </Typography>

                <Button
                    fullWidth
                    variant="contained"
                    sx={{
                        mt: 4,
                        py: 1.5,
                        borderRadius: 2,
                        backgroundColor: "primary.main",
                        "&:hover": {
                            backgroundColor: "primary.dark",
                        },
                    }}
                    onClick={() => navigate("/")}
                >
                    Back to Dashboard
                </Button>
            </Paper>
        </Box>
    );
};

export default Login;
