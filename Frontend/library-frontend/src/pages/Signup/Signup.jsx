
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
} from "@mui/material";

import MenuBookIcon from "@mui/icons-material/MenuBook";
import { useAppTheme } from "../../theme/ThemeContext";
import api from "../../config/api";

const Signup = () => {
    const navigate = useNavigate();
    const { mode } = useAppTheme();

    const isDark = mode === "dark";

    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const [emailError, setEmailError] = useState("");
    const [passwordError, setPasswordError] = useState("");

    const handleSignup = async (e) => {
        e.preventDefault();

        setError("");
        setEmailError("");
        setPasswordError("");

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const trimmedEmail = email.trim();

        let isValid = true;

        if (!emailRegex.test(trimmedEmail)) {
            setEmailError("Please enter a valid email address.");
            isValid = false;
        }

        if (password.length < 8) {
            setPasswordError("Password must contain at least 8 characters.");
            isValid = false;
        }

        if (!isValid) return;

        setLoading(true);

        try {
            const response = await api.post("/auth/signup", {
                fullName,
                email: trimmedEmail,
                phone,
                password,
            });

            const { jwt, user } = response.data;

            if (!jwt) {
                throw new Error("Authentication token was not received.");
            }

            sessionStorage.setItem("jwt", jwt);
            sessionStorage.setItem("user", JSON.stringify(user));

            console.log("Signup successful!");
            console.log("User:", user);

            navigate("/");

        } catch (err) {
            console.error("Signup failed:", err);

            setError(
                err.response?.data?.message ||
                err.message ||
                "Signup failed. Please try again."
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
                    border: isDark ? "1px solid #334155" : "none",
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
                    Create your library account
                </Typography>

                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}

                <Box component="form" onSubmit={handleSignup}>
                    <TextField
                        fullWidth
                        label="Full Name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        required
                        margin="normal"
                    />

                    <TextField
                        fullWidth
                        label="Email Address"
                        type="email"
                        value={email}
                        onChange={(e) => {
                            setEmail(e.target.value);
                            setEmailError("");
                        }}
                        error={Boolean(emailError)}
                        helperText={emailError}
                        required
                        margin="normal"
                    />

                    <TextField
                        fullWidth
                        label="Phone Number (Optional)"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        margin="normal"
                    />

                    <TextField
                        fullWidth
                        label="Password"
                        type="password"
                        value={password}
                        onChange={(e) => {
                            setPassword(e.target.value);
                            setPasswordError("");
                        }}
                        error={Boolean(passwordError)}
                        helperText={passwordError || "Minimum 8 characters required"}
                        inputProps={{ minLength: 8, maxLength: 72 }}
                        required
                        margin="normal"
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
                            <CircularProgress size={24} color="inherit" />
                        ) : (
                            "Create Account"
                        )}
                    </Button>
                </Box>

                <Typography
                    color="text.secondary"
                    sx={{ mt: 3 }}
                >
                    Already have an account?{" "}
                    <Button
                        onClick={() => navigate("/login")}
                        size="small"
                    >
                        Login
                    </Button>
                </Typography>
            </Paper>
        </Box>
    );
};

export default Signup;
