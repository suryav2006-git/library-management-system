
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import {
    Alert,
    Avatar,
    Box,
    Button,
    Chip,
    Divider,
    IconButton,
    InputAdornment,
    MenuItem,
    Paper,
    Snackbar,
    Switch,
    TextField,
    Typography
} from "@mui/material";

import {
    Help,
    Language,
    ManageAccounts,
    Notifications,
    Palette,
    Person,
    Save,
    Security,
    Visibility,
    VisibilityOff
} from "@mui/icons-material";

import api from "../../config/api";
import { useAppTheme } from "../../theme/ThemeContext";
import "./Settings.css";

const LANGUAGE_MAP = {
    English: "en",
    Tamil: "ta",
    Hindi: "hi"
};

const Settings = () => {

    const { mode, toggleTheme } = useAppTheme();
    const { t, i18n } = useTranslation();

    const [activeTab, setActiveTab] = useState("profile");

    const [profile, setProfile] = useState({
        id: null,
        name: "",
        email: "",
        phone: "",
        role: "",
        authProvider: "LOCAL"
    });

    const [originalProfile, setOriginalProfile] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [changingPassword, setChangingPassword] = useState(false);

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // Backend preferences state.
    const [preferences, setPreferences] = useState({
        language: "English",
        emailNotifications: true,
        dueDateReminders: true,
        reservationUpdates: true,
        newBookNotifications: false
    });

    const [preferencesLoading, setPreferencesLoading] = useState(true);
    const [preferencesSaving, setPreferencesSaving] = useState(false);
    const [preferencesError, setPreferencesError] = useState("");

    const [message, setMessage] = useState({
        open: false,
        severity: "success",
        text: ""
    });

    const [profileError, setProfileError] = useState("");

    // Load actual logged-in user profile.
    useEffect(() => {

        const fetchProfile = async () => {
            try {
                setLoading(true);
                setProfileError("");

                const response = await api.get("/api/users/profile");
                const data = response.data;

                const userProfile = {
                    id: data.id,
                    name: data.fullName || "",
                    email: data.email || "",
                    phone: data.phone || "",
                    role: data.role || "",
                    authProvider: data.authProvider || "LOCAL"
                };

                setProfile(userProfile);
                setOriginalProfile(userProfile);

            } catch (error) {
                console.error("Failed to load profile:", error);

                setProfileError(
                    error.response?.data?.message ||
                    error.response?.data ||
                    "Unable to load your profile. Please try again."
                );

            } finally {
                setLoading(false);
            }
        };

        fetchProfile();

    }, []);

    // Load logged-in user's preferences from the backend.
    useEffect(() => {

        const fetchPreferences = async () => {
            try {
                setPreferencesLoading(true);
                setPreferencesError("");

                const response = await api.get("/api/users/preferences");
                const data = response.data;

                const loadedPreferences = {
                    language: data.language,
                    emailNotifications: data.emailNotifications,
                    dueDateReminders: data.dueDateReminders,
                    reservationUpdates: data.reservationUpdates,
                    newBookNotifications: data.newBookNotifications
                };

                setPreferences(loadedPreferences);

                await i18n.changeLanguage(
                    LANGUAGE_MAP[data.language] || "en"
                );

            } catch (error) {
                console.error("Failed to load preferences:", error);

                setPreferencesError(
                    error.response?.data?.message ||
                    error.response?.data ||
                    "Unable to load your preferences."
                );

            } finally {
                setPreferencesLoading(false);
            }
        };

        fetchPreferences();

    }, [i18n]);

    const showMessage = (text, severity = "success") => {
        setMessage({
            open: true,
            severity,
            text
        });
    };

    const handleProfileChange = (e) => {
        setProfile((previous) => ({
            ...previous,
            [e.target.name]: e.target.value
        }));
    };

    const handleSaveProfile = async (e) => {
        e.preventDefault();

        if (!profile.name.trim()) {
            showMessage("Full name is required.", "error");
            return;
        }

        try {
            setSaving(true);

            const response = await api.put("/api/users/profile", {
                fullName: profile.name.trim(),
                phone: profile.phone
            });

            const data = response.data;

            const updatedProfile = {
                ...profile,
                name: data.fullName || profile.name,
                email: data.email || profile.email,
                phone: data.phone || "",
                role: data.role || profile.role
            };

            setProfile(updatedProfile);
            setOriginalProfile(updatedProfile);

            showMessage("Profile updated successfully.");

        } catch (error) {
            console.error("Profile update failed:", error);

            showMessage(
                error.response?.data?.message ||
                error.response?.data ||
                "Failed to update profile.",
                "error"
            );

        } finally {
            setSaving(false);
        }
    };

    const handleCancelProfile = () => {
        if (originalProfile) {
            setProfile(originalProfile);
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();

        if (!currentPassword || !newPassword || !confirmPassword) {
            showMessage("Please fill in all password fields.", "error");
            return;
        }

        if (newPassword.length < 8 || newPassword.length > 72) {
            showMessage(
                "New password must be between 8 and 72 characters.",
                "error"
            );
            return;
        }

        if (newPassword !== confirmPassword) {
            showMessage("New passwords do not match.", "error");
            return;
        }

        if (currentPassword === newPassword) {
            showMessage(
                "New password must be different from current password.",
                "error"
            );
            return;
        }

        try {
            setChangingPassword(true);

            await api.put("/api/users/change-password", {
                currentPassword,
                newPassword
            });

            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");

            showMessage("Password changed successfully.");

        } catch (error) {
            console.error("Password change failed:", error);

            showMessage(
                error.response?.data?.message ||
                error.response?.data ||
                "Failed to change password.",
                "error"
            );

        } finally {
            setChangingPassword(false);
        }
    };

    // Save preferences to the backend.
    const handleSavePreferences = async (updatedPreferences) => {

        try {
            setPreferencesSaving(true);
            setPreferencesError("");

            const response = await api.put(
                "/api/users/preferences",
                updatedPreferences
            );

            const data = response.data;

            const savedPreferences = {
                language: data.language,
                emailNotifications: data.emailNotifications,
                dueDateReminders: data.dueDateReminders,
                reservationUpdates: data.reservationUpdates,
                newBookNotifications: data.newBookNotifications
            };

            setPreferences(savedPreferences);

            await i18n.changeLanguage(
                LANGUAGE_MAP[data.language] || "en"
            );

            showMessage("Preferences saved successfully.");

        } catch (error) {
            console.error("Failed to save preferences:", error);

            showMessage(
                error.response?.data?.message ||
                error.response?.data ||
                "Failed to save preferences.",
                "error"
            );

        } finally {
            setPreferencesSaving(false);
        }
    };

    // Handle language selection.
    const handleLanguageChange = (e) => {
        handleSavePreferences({
            ...preferences,
            language: e.target.value
        });
    };

    // Handle notification switches.
    const handleNotificationChange = (id, checked) => {
        handleSavePreferences({
            ...preferences,
            [id]: checked
        });
    };

    const settingsMenu = [
        {
            title: t("general"),
            items: [
                {
                    id: "profile",
                    label: t("myProfile"),
                    icon: <Person />
                },
                {
                    id: "account",
                    label: t("account"),
                    icon: <ManageAccounts />
                }
            ]
        },
        {
            title: t("preferences"),
            items: [
                {
                    id: "appearance",
                    label: t("appearance"),
                    icon: <Palette />
                },
                {
                    id: "notifications",
                    label: t("notifications"),
                    icon: <Notifications />
                },
                {
                    id: "preferences",
                    label: t("language"),
                    icon: <Language />
                }
            ]
        },
        {
            title: t("securitySupport"),
            items: [
                {
                    id: "security",
                    label: t("security"),
                    icon: <Security />
                },
                {
                    id: "support",
                    label: t("helpSupport"),
                    icon: <Help />
                }
            ]
        }
    ];

    const renderContent = () => {

        if (loading) {
            return <Typography>Loading settings...</Typography>;
        }

        switch (activeTab) {

            case "profile":
                return (
                    <Box>
                        <Typography variant="h5" className="settings-heading">
                            {t("myProfile")}
                        </Typography>

                        <Typography className="settings-description">
                            Manage your personal information.
                        </Typography>

                        <Divider sx={{ my: 3 }} />

                        {profileError && (
                            <Alert severity="error" sx={{ mb: 3 }}>
                                {profileError}
                            </Alert>
                        )}

                        <Box className="profile-avatar-section">
                            <Avatar
                                sx={{
                                    width: 90,
                                    height: 90,
                                    bgcolor: "primary.main",
                                    fontSize: 35
                                }}
                            >
                                {profile.name.charAt(0).toUpperCase() || "U"}
                            </Avatar>

                            <Box>
                                <Typography fontWeight={600}>
                                    {profile.name}
                                </Typography>

                                <Typography variant="body2" color="text.secondary">
                                    Your account profile information.
                                </Typography>
                            </Box>
                        </Box>

                        <form onSubmit={handleSaveProfile}>
                            <Box className="settings-form-grid">

                                <TextField
                                    label="Full Name"
                                    name="name"
                                    value={profile.name}
                                    onChange={handleProfileChange}
                                    fullWidth
                                    required
                                />

                                <TextField
                                    label="Email Address"
                                    value={profile.email}
                                    fullWidth
                                    disabled
                                />

                                <TextField
                                    label="Phone Number"
                                    name="phone"
                                    value={profile.phone}
                                    onChange={handleProfileChange}
                                    fullWidth
                                />

                                <TextField
                                    label="Account Role"
                                    value={profile.role}
                                    fullWidth
                                    disabled
                                />

                            </Box>

                            <Box sx={{ display: "flex", gap: 2, mt: 3 }}>
                                <Button
                                    type="submit"
                                    variant="contained"
                                    startIcon={<Save />}
                                    className="settings-save-button"
                                    disabled={saving || Boolean(profileError)}
                                >
                                    {saving ? "Saving..." : "Save Changes"}
                                </Button>

                                <Button
                                    variant="outlined"
                                    onClick={handleCancelProfile}
                                    disabled={saving}
                                >
                                    Cancel
                                </Button>
                            </Box>
                        </form>
                    </Box>
                );

            case "account":
                return (
                    <Box>
                        <Typography variant="h5" className="settings-heading">
                            Account Settings
                        </Typography>

                        <Typography className="settings-description">
                            Manage your account information and password.
                        </Typography>

                        <Divider sx={{ my: 3 }} />

                        <Box className="settings-form-grid">
                            <TextField
                                label="Username"
                                value={profile.name}
                                fullWidth
                                disabled
                            />

                            <TextField
                                label="Email"
                                value={profile.email}
                                fullWidth
                                disabled
                            />
                        </Box>

                        <Divider sx={{ my: 3 }} />

                        <Typography variant="h6" sx={{ mb: 2 }}>
                            Change Password
                        </Typography>

                        {profile.authProvider === "GOOGLE" ? (
                            <Alert severity="info">
                                This account uses Google authentication.
                                Manage its password through your Google account.
                            </Alert>
                        ) : (
                            <form onSubmit={handleChangePassword}>
                                <Box className="settings-form-grid">

                                    <TextField
                                        label="Current Password"
                                        type={showCurrentPassword ? "text" : "password"}
                                        value={currentPassword}
                                        onChange={(e) => setCurrentPassword(e.target.value)}
                                        fullWidth
                                        required
                                        slotProps={{
                                            input: {
                                                endAdornment: (
                                                    <InputAdornment position="end">
                                                        <IconButton
                                                            aria-label={showCurrentPassword ? "Hide current password" : "Show current password"}
                                                            onClick={() => setShowCurrentPassword((prev) => !prev)}
                                                            onMouseDown={(e) => e.preventDefault()}
                                                            edge="end"
                                                        >
                                                            {showCurrentPassword ? <VisibilityOff /> : <Visibility />}
                                                        </IconButton>
                                                    </InputAdornment>
                                                )
                                            }
                                        }}
                                    />

                                    <TextField
                                        label="New Password"
                                        type={showNewPassword ? "text" : "password"}
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        fullWidth
                                        required
                                        slotProps={{
                                            htmlInput: { minLength: 8 },
                                            input: {
                                                endAdornment: (
                                                    <InputAdornment position="end">
                                                        <IconButton
                                                            aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                                                            onClick={() => setShowNewPassword((prev) => !prev)}
                                                            onMouseDown={(e) => e.preventDefault()}
                                                            edge="end"
                                                        >
                                                            {showNewPassword ? <VisibilityOff /> : <Visibility />}
                                                        </IconButton>
                                                    </InputAdornment>
                                                )
                                            }
                                        }}
                                    />

                                    <TextField
                                        label="Confirm New Password"
                                        type={showConfirmPassword ? "text" : "password"}
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        fullWidth
                                        required
                                        slotProps={{
                                            input: {
                                                endAdornment: (
                                                    <InputAdornment position="end">
                                                        <IconButton
                                                            aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                                                            onClick={() => setShowConfirmPassword((prev) => !prev)}
                                                            onMouseDown={(e) => e.preventDefault()}
                                                            edge="end"
                                                        >
                                                            {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                                                        </IconButton>
                                                    </InputAdornment>
                                                )
                                            }
                                        }}
                                    />

                                </Box>

                                <Button
                                    type="submit"
                                    variant="contained"
                                    startIcon={<Save />}
                                    className="settings-save-button"
                                    disabled={changingPassword}
                                >
                                    {changingPassword
                                        ? "Updating..."
                                        : "Update Password"}
                                </Button>
                            </form>
                        )}
                    </Box>
                );

            case "appearance":
                return (
                    <Box>
                        <Typography variant="h5" className="settings-heading">
                            {t("appearance")}
                        </Typography>

                        <Typography className="settings-description">
                            Customize your LibraryHub experience.
                        </Typography>

                        <Divider sx={{ my: 3 }} />

                        <Box className="settings-option">
                            <Box>
                                <Typography fontWeight={600}>
                                    {t("darkMode")}
                                </Typography>

                                <Typography variant="body2" color="text.secondary">
                                    Enable dark appearance throughout LibraryHub.
                                </Typography>
                            </Box>

                            <Switch
                                checked={mode === "dark"}
                                onChange={toggleTheme}
                            />
                        </Box>

                        <Chip
                            label={
                                mode === "dark"
                                    ? t("darkModeSelected")
                                    : t("lightModeSelected")
                            }
                            color="primary"
                            sx={{ mt: 3 }}
                        />

                        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                            Your appearance preference is saved on this device.
                        </Typography>
                    </Box>
                );

            case "notifications":
                return (
                    <Box>
                        <Typography variant="h5" className="settings-heading">
                            {t("notifications")}
                        </Typography>

                        <Typography className="settings-description">
                            {t("notificationDescription")}
                        </Typography>

                        <Divider sx={{ my: 3 }} />

                        {preferencesError && (
                            <Alert severity="error" sx={{ mb: 2 }}>
                                {preferencesError}
                            </Alert>
                        )}

                        {[
                            {
                                id: "emailNotifications",
                                title: t("emailNotifications"),
                                description: t("emailNotificationsDescription")
                            },
                            {
                                id: "dueDateReminders",
                                title: t("dueDateReminders"),
                                description: t("dueDateRemindersDescription")
                            },
                            {
                                id: "reservationUpdates",
                                title: t("reservationUpdates"),
                                description: t("reservationUpdatesDescription")
                            },
                            {
                                id: "newBookNotifications",
                                title: t("newBookNotifications"),
                                description: t("newBookNotificationsDescription")
                            }
                        ].map((item) => (
                            <Box className="settings-option" key={item.id}>
                                <Box>
                                    <Typography fontWeight={600}>
                                        {item.title}
                                    </Typography>

                                    <Typography variant="body2" color="text.secondary">
                                        {item.description}
                                    </Typography>
                                </Box>

                                <Switch
                                    checked={preferences[item.id]}
                                    disabled={
                                        preferencesLoading ||
                                        preferencesSaving ||
                                        Boolean(preferencesError)
                                    }
                                    onChange={(e) =>
                                        handleNotificationChange(
                                            item.id,
                                            e.target.checked
                                        )
                                    }
                                />
                            </Box>
                        ))}

                        {preferencesSaving && (
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                                Saving preferences...
                            </Typography>
                        )}
                    </Box>
                );

            case "security":
                return (
                    <Box>
                        <Typography variant="h5" className="settings-heading">
                            {t("securitySupport")}
                        </Typography>

                        <Typography className="settings-description">
                            Review your account security information.
                        </Typography>

                        <Divider sx={{ my: 3 }} />

                        <Alert severity="info" sx={{ mb: 3 }}>
                            Two-factor authentication is not currently available.
                        </Alert>

                        <Box className="settings-option">
                            <Box>
                                <Typography fontWeight={600}>
                                    Authentication Provider
                                </Typography>

                                <Typography variant="body2" color="text.secondary">
                                    Your account sign-in method.
                                </Typography>
                            </Box>

                            <Chip
                                label={profile.authProvider}
                                color="primary"
                            />
                        </Box>

                        <Box className="settings-option">
                            <Box>
                                <Typography fontWeight={600}>
                                    Account Status
                                </Typography>

                                <Typography variant="body2" color="text.secondary">
                                    Your account is currently active.
                                </Typography>
                            </Box>

                            <Chip label="Active" color="success" />
                        </Box>
                    </Box>
                );

            case "preferences":
                return (
                    <Box>
                        <Typography variant="h5" className="settings-heading">
                            {t("language")} {t("preferences")}
                        </Typography>

                        <Typography className="settings-description">
                            {t("languageDescription")}
                        </Typography>

                        <Divider sx={{ my: 3 }} />

                        {preferencesError && (
                            <Alert severity="error" sx={{ mb: 2 }}>
                                {preferencesError}
                            </Alert>
                        )}

                        <TextField
                            select
                            label={t("selectLanguage")}
                            value={preferences.language}
                            onChange={handleLanguageChange}
                            disabled={
                                preferencesLoading ||
                                preferencesSaving ||
                                Boolean(preferencesError)
                            }
                            fullWidth
                        >
                            <MenuItem value="English">English</MenuItem>
                            <MenuItem value="Tamil">தமிழ் (Tamil)</MenuItem>
                            <MenuItem value="Hindi">हिन्दी (Hindi)</MenuItem>
                        </TextField>

                        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                            {preferencesSaving
                                ? "Saving preferences..."
                                : t("languageSaved")}
                        </Typography>
                    </Box>
                );

            case "support":
                return (
                    <Box>
                        <Typography variant="h5" className="settings-heading">
                            {t("helpSupport")}
                        </Typography>

                        <Typography className="settings-description">
                            Need help using LibraryHub?
                        </Typography>

                        <Divider sx={{ my: 3 }} />

                        <Paper className="support-card">
                            <Help sx={{ fontSize: 45, color: "primary.main" }} />

                            <Typography variant="h6" sx={{ mt: 2 }}>
                                LibraryHub Support
                            </Typography>

                            <Typography color="text.secondary" sx={{ mt: 1 }}>
                                Get assistance with your library account,
                                borrowing, reservations and other services.
                            </Typography>

                            <Typography sx={{ mt: 2 }}>
                                Application: LibraryHub
                            </Typography>

                            <Typography>
                                Version: 1.0.0
                            </Typography>
                        </Paper>
                    </Box>
                );

            default:
                return null;
        }
    };

    return (
        <Box className="settings-page">

            <Box className="settings-header">
                <Box>
                    <Typography variant="h4" fontWeight={700}>
                        {t("settings")}
                    </Typography>

                    <Typography color="text.secondary">
                        {t("settingsDescription")}
                    </Typography>
                </Box>

                <Avatar
                    sx={{
                        bgcolor: "primary.main",
                        width: 48,
                        height: 48
                    }}
                >
                    {profile.name.charAt(0).toUpperCase() || "U"}
                </Avatar>
            </Box>

            <Box className="settings-layout">

                <Paper className="settings-navigation">
                    {settingsMenu.map((group) => (
                        <Box key={group.title}>
                            <Typography className="settings-menu-title">
                                {group.title}
                            </Typography>

                            {group.items.map((item) => (
                                <Box
                                    key={item.id}
                                    className={`settings-menu-item ${activeTab === item.id ? "active" : ""}`}
                                    onClick={() => setActiveTab(item.id)}
                                >
                                    {item.icon}

                                    <Typography>
                                        {item.label}
                                    </Typography>
                                </Box>
                            ))}
                        </Box>
                    ))}
                </Paper>

                <Paper className="settings-content">
                    {renderContent()}
                </Paper>

            </Box>

            <Snackbar
                open={message.open}
                autoHideDuration={3500}
                onClose={() =>
                    setMessage((previous) => ({
                        ...previous,
                        open: false
                    }))
                }
            >
                <Alert
                    severity={message.severity}
                    onClose={() =>
                        setMessage((previous) => ({
                            ...previous,
                            open: false
                        }))
                    }
                    variant="filled"
                >
                    {message.text}
                </Alert>
            </Snackbar>

        </Box>
    );
};

export default Settings;
