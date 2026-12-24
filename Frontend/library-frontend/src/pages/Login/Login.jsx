
import React, { useState } from "react";
import { useNavigate } from "react-router";

import {
    Box,
    Button,
    Typography,
    Paper,
    TextField,
    Alert,
    CircularProgress,
    IconButton,
    InputAdornment,
} from "@mui/material";

import MenuBookIcon from "@mui/icons-material/MenuBook";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";

import { useAppTheme } from "../../theme/ThemeContext";
import api from "../../config/api";

const Login = () => {
    const navigate = useNavigate();
    const { mode } = useAppTheme();

    const isDark = mode === "dark";

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            const response = await api.post("/auth/login", {
                email,
                password,
            });

            const { jwt, user } = response.data;

            if (!jwt) {
                throw new Error("Authentication token was not received.");
            }

            // Store authentication details
            sessionStorage.setItem("jwt", jwt);
            sessionStorage.setItem("user", JSON.stringify(user));

            console.log("Login successful!");
            console.log("User:", user);

            // Navigate to Dashboard
            navigate("/");

        } catch (err) {
            console.error("Login failed:", err);

            setError(
                err.response?.data?.message ||
                err.message ||
                "Login failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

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
                    sx={{ mt: 1, mb: 3 }}
                >
                    Sign in to your library account
                </Typography>

                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}

                <Box
                    component="form"
                    onSubmit={handleLogin}
                >
                    <TextField
                        fullWidth
                        label="Email Address"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        margin="normal"
                    />

                    <TextField
                        fullWidth
                        label="Password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        margin="normal"
                        slotProps={{
                            input: {
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton
                                            aria-label={
                                                showPassword
                                                    ? "Hide password"
                                                    : "Show password"
                                            }
                                            onClick={() =>
                                                setShowPassword((prev) => !prev)
                                            }
                                            onMouseDown={(e) => e.preventDefault()}
                                            edge="end"
                                        >
                                            {showPassword ? (
                                                <VisibilityOffIcon />
                                            ) : (
                                                <VisibilityIcon />
                                            )}
                                        </IconButton>
                                    </InputAdornment>
                                ),
                            },
                        }}
                    />

                    <Button
                        fullWidth
                        type="submit"
                        variant="contained"
                        disabled={loading}
                        sx={{
                            mt: 4,
                            py: 1.5,
                            borderRadius: 2,
                        }}
                    >
                        {loading ? (
                            <CircularProgress
                                size={24}
                                color="inherit"
                            />
                        ) : (
                            "Login"
                        )}
                    </Button>
                </Box>

                {/* Sign Up Link */}
                <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 3 }}
                >
                    Don't have an account?{" "}
                    <Typography
                        component="span"
                        color="primary"
                        sx={{
                            fontWeight: "bold",
                            cursor: "pointer",
                            "&:hover": {
                                textDecoration: "underline",
                            },
                        }}
                        onClick={() => navigate("/signup")}
                    >
                        Sign Up
                    </Typography>
                </Typography>

            </Paper>
        </Box>
    );
};

export default Login;
