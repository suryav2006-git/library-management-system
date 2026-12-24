
import { useEffect, useState } from "react";

import {
    Alert,
    Avatar,
    Box,
    Button,
    Chip,
    CircularProgress,
    Divider,
    Grid,
    Paper,
    Snackbar,
    TextField,
    Typography
} from "@mui/material";

import { useTheme } from "@mui/material/styles";

import {
    Bookmark,
    Edit,
    History,
    LocalLibrary,
    MenuBook,
    Person,
    Save
} from "@mui/icons-material";

import api from "../../config/api";
import "./Profile.css";

const Profile = () => {
    const theme = useTheme();

    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [profile, setProfile] = useState({
        id: "",
        name: "",
        email: "",
        phone: "",
        role: "",
        createdAt: null
    });

    const [originalProfile, setOriginalProfile] = useState(null);

    const [loans, setLoans] = useState([]);
    const [reservations, setReservations] = useState([]);

    const [subscription, setSubscription] = useState(null);
    const [subscriptionLoading, setSubscriptionLoading] = useState(true);

    const [libraryLoading, setLibraryLoading] = useState(true);

    const [snackbar, setSnackbar] = useState({
        open: false,
        message: "",
        severity: "success"
    });

    // Load logged-in user's profile
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await api.get("/api/users/profile");

                const data = response.data;

                const profileData = {
                    id: data.id,
                    name: data.fullName || "",
                    email: data.email || "",
                    phone: data.phone || "",
                    role: data.role || "",
                    createdAt: data.createdAt || null
                };

                setProfile(profileData);
                setOriginalProfile(profileData);
            } catch (error) {
                console.error("Failed to load profile:", error);

                setSnackbar({
                    open: true,
                    message:
                        error.response?.data?.message ||
                        "Unable to load your profile. Please try again.",
                    severity: "error"
                });
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    // Fetch all pages of a paginated API
    const fetchAllPages = async (url) => {
        const pageSize = 100;

        const firstResponse = await api.get(url, {
            params: { page: 0, size: pageSize }
        });

        const firstPage = firstResponse.data;
        let allRecords = firstPage.content || [];

        const totalPages = firstPage.totalPages || 1;

        for (let page = 1; page < totalPages; page++) {
            const response = await api.get(url, {
                params: { page, size: pageSize }
            });

            allRecords = allRecords.concat(response.data.content || []);
        }

        return allRecords;
    };

    // Fetch borrowing and reservation history
    useEffect(() => {
        const fetchLibraryData = async () => {
            try {
                const [loanRecords, reservationRecords] = await Promise.all([
                    fetchAllPages("/api/book-loans/my"),
                    fetchAllPages("/api/reservations/my")
                ]);

                setLoans(loanRecords);
                setReservations(reservationRecords);
            } catch (error) {
                console.error("Failed to load library activity:", error);
            } finally {
                setLibraryLoading(false);
            }
        };

        fetchLibraryData();
    }, []);

    // Fetch logged-in user's active subscription
    useEffect(() => {
        const fetchSubscription = async () => {
            try {
                const response = await api.get(
                    "/api/subscriptions/user/active"
                );

                setSubscription(response.data);
            } catch (error) {
                const message =
                    error.response?.data?.message || error.message || "";

                // No active subscription is an expected situation.
                if (
                    error.response?.status !== 404 &&
                    !message.includes("No Active Subscription Found")
                ) {
                    console.error(
                        "Failed to load subscription:",
                        error
                    );
                }

                setSubscription(null);
            } finally {
                setSubscriptionLoading(false);
            }
        };

        fetchSubscription();
    }, []);

    // Format dates for display
    const formatDate = (dateValue) => {
        if (!dateValue) {
            return "Not available";
        }

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return "Not available";
        }

        return date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        });
    };

    const membershipDate = formatDate(profile.createdAt);

    const subscriptionIsActive =
        subscription?.isActive === true &&
        subscription?.isValid === true &&
        subscription?.isExpired !== true;

    // Handle input changes
    const handleChange = (event) => {
        const { name, value } = event.target;

        setProfile((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Cancel editing and restore original values
    const handleCancel = () => {
        if (originalProfile) {
            setProfile(originalProfile);
        }

        setIsEditing(false);
    };

    // Save profile changes to backend
    const handleSave = async () => {
        if (!profile.name.trim()) {
            setSnackbar({
                open: true,
                message: "Full name is required.",
                severity: "error"
            });
            return;
        }

        try {
            setSaving(true);

            const response = await api.put("/api/users/profile", {
                fullName: profile.name.trim(),
                phone: profile.phone.trim()
            });

            const data = response.data;

            const updatedProfile = {
                id: data.id,
                name: data.fullName || "",
                email: data.email || "",
                phone: data.phone || "",
                role: data.role || "",
                createdAt: data.createdAt || profile.createdAt
            };

            setProfile(updatedProfile);
            setOriginalProfile(updatedProfile);
            setIsEditing(false);

            setSnackbar({
                open: true,
                message: "Profile updated successfully!",
                severity: "success"
            });
        } catch (error) {
            console.error("Failed to update profile:", error);

            setSnackbar({
                open: true,
                message:
                    error.response?.data?.message ||
                    "Unable to update your profile. Please try again.",
                severity: "error"
            });
        } finally {
            setSaving(false);
        }
    };

    const cardStyle = {
        bgcolor: "background.paper",
        color: "text.primary",
        borderColor: "divider"
    };

    const returnedLoans = loans.filter(
        (loan) => loan.status === "RETURNED"
    );

    const activeLoans = loans.filter(
        (loan) => loan.status === "CHECKED_OUT"
    );

    const statistics = [
        {
            title: "Books Borrowed",
            value: libraryLoading ? "..." : loans.length,
            icon: <MenuBook />,
            color: "#6366f1"
        },
        {
            title: "Returned Books",
            value: libraryLoading ? "..." : returnedLoans.length,
            icon: <LocalLibrary />,
            color: "#10b981"
        },
        {
            title: "Active Loans",
            value: libraryLoading ? "..." : activeLoans.length,
            icon: <History />,
            color: "#f59e0b"
        },
        {
            title: "Reservations",
            value: libraryLoading ? "..." : reservations.length,
            icon: <Bookmark />,
            color: "#a855f7"
        }
    ];

    if (loading) {
        return (
            <Box
                className="profile-page"
                sx={{
                    bgcolor: "background.default",
                    color: "text.primary",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    minHeight: "60vh"
                }}
            >
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box
            className="profile-page"
            sx={{
                bgcolor: "background.default",
                color: "text.primary"
            }}
        >
            {/* PROFILE HEADER */}

            <Paper
                className="profile-banner"
                sx={{
                    ...cardStyle,
                    background: theme.palette.mode === "light"
                        ? "linear-gradient(135deg, #ffffff 0%, #eef2ff 100%)"
                        : "linear-gradient(135deg, #1e293b 0%, #252044 100%)"
                }}
            >
                <Box className="profile-banner-content">
                    <Avatar className="profile-avatar">
                        {profile.name
                            ? profile.name.charAt(0).toUpperCase()
                            : "U"}
                    </Avatar>

                    <Box className="profile-user-details">
                        <Typography
                            variant="h4"
                            sx={{ color: "text.primary" }}
                        >
                            {profile.name}
                        </Typography>

                        <Typography sx={{ color: "text.secondary" }}>
                            {profile.email}
                        </Typography>

                        <Box className="profile-badges">
                            <Chip
                                label={
                                    subscriptionLoading
                                        ? "Checking Subscription..."
                                        : subscriptionIsActive
                                            ? "Active Subscription"
                                            : "No Active Subscription"
                                }
                                color={
                                    subscriptionLoading
                                        ? "default"
                                        : subscriptionIsActive
                                            ? "success"
                                            : "default"
                                }
                                size="small"
                            />

                            <Chip
                                label="LibraryHub Member"
                                size="small"
                                variant="outlined"
                            />
                        </Box>
                    </Box>
                </Box>

                <Button
                    variant="contained"
                    startIcon={<Edit />}
                    onClick={isEditing ? handleCancel : () => setIsEditing(true)}
                    className="profile-edit-button"
                    disabled={saving}
                >
                    {isEditing ? "Cancel" : "Edit Profile"}
                </Button>
            </Paper>

            {/* LIBRARY STATISTICS */}

            <Typography
                variant="h5"
                className="profile-section-title"
                sx={{ color: "text.primary" }}
            >
                My Library Statistics
            </Typography>

            <Grid container spacing={2}>
                {statistics.map((item, index) => (
                    <Grid xs={12} sm={6} md={3} key={index}>
                        <Paper
                            className="profile-stat-card"
                            sx={cardStyle}
                        >
                            <Box
                                className="profile-stat-icon"
                                sx={{
                                    color: item.color,
                                    backgroundColor: `${item.color}15`
                                }}
                            >
                                {item.icon}
                            </Box>

                            <Box>
                                <Typography
                                    className="profile-stat-value"
                                    sx={{ color: "text.primary" }}
                                >
                                    {item.value}
                                </Typography>

                                <Typography
                                    className="profile-stat-title"
                                    sx={{ color: "text.secondary" }}
                                >
                                    {item.title}
                                </Typography>
                            </Box>
                        </Paper>
                    </Grid>
                ))}
            </Grid>

            {/* PERSONAL INFORMATION */}

            <Box className="profile-content-grid">
                <Paper
                    className="profile-information-card"
                    sx={cardStyle}
                >
                    <Box className="profile-card-header">
                        <Box>
                            <Typography variant="h6" fontWeight={700}>
                                Personal Information
                            </Typography>

                            <Typography
                                variant="body2"
                                color="text.secondary"
                            >
                                Manage your personal details.
                            </Typography>
                        </Box>

                        <Person
                            sx={{
                                color: "primary.main",
                                fontSize: 28
                            }}
                        />
                    </Box>

                    <Divider sx={{ my: 3 }} />

                    <Box className="profile-form-grid">
                        <TextField
                            label="Full Name"
                            name="name"
                            value={profile.name}
                            onChange={handleChange}
                            disabled={!isEditing || saving}
                            required
                            fullWidth
                        />

                        <TextField
                            label="Email Address"
                            name="email"
                            value={profile.email}
                            disabled
                            fullWidth
                        />

                        <TextField
                            label="Phone Number"
                            name="phone"
                            value={profile.phone}
                            onChange={handleChange}
                            disabled={!isEditing || saving}
                            fullWidth
                        />
                    </Box>

                    {isEditing && (
                        <Button
                            variant="contained"
                            startIcon={
                                saving ? (
                                    <CircularProgress size={18} color="inherit" />
                                ) : (
                                    <Save />
                                )
                            }
                            onClick={handleSave}
                            disabled={saving}
                            className="profile-save-button"
                        >
                            {saving ? "Saving..." : "Save Changes"}
                        </Button>
                    )}
                </Paper>

                {/* MEMBERSHIP INFORMATION */}

                <Paper
                    className="profile-information-card"
                    sx={cardStyle}
                >
                    <Box className="profile-card-header">
                        <Box>
                            <Typography variant="h6" fontWeight={700}>
                                Membership Information
                            </Typography>

                            <Typography
                                variant="body2"
                                color="text.secondary"
                            >
                                Your library membership details.
                            </Typography>
                        </Box>

                        <LocalLibrary
                            sx={{
                                color: "primary.main",
                                fontSize: 28
                            }}
                        />
                    </Box>

                    <Divider sx={{ my: 3 }} />

                    <Box className="membership-details">
                        <Box
                            className="membership-item"
                            sx={{ borderColor: "divider" }}
                        >
                            <Typography color="text.secondary">
                                Member ID
                            </Typography>

                            <Typography fontWeight={600}>
                                {profile.id ? `LIB${profile.id}` : "—"}
                            </Typography>
                        </Box>

                        <Box
                            className="membership-item"
                            sx={{ borderColor: "divider" }}
                        >
                            <Typography color="text.secondary">
                                Membership Date
                            </Typography>

                            <Typography fontWeight={600}>
                                {membershipDate}
                            </Typography>
                        </Box>

                        <Box
                            className="membership-item"
                            sx={{ borderColor: "divider" }}
                        >
                            <Typography color="text.secondary">
                                Account Role
                            </Typography>

                            <Typography fontWeight={600}>
                                {profile.role || "—"}
                            </Typography>
                        </Box>

                        <Box
                            className="membership-item"
                            sx={{ borderColor: "divider" }}
                        >
                            <Typography color="text.secondary">
                                Membership Type
                            </Typography>

                            <Typography fontWeight={600}>
                                {subscriptionLoading
                                    ? "Loading..."
                                    : subscription?.planName ||
                                    "No Active Subscription"}
                            </Typography>
                        </Box>

                        <Box
                            className="membership-item"
                            sx={{ borderColor: "divider" }}
                        >
                            <Typography color="text.secondary">
                                Subscription Status
                            </Typography>

                            <Chip
                                label={
                                    subscriptionLoading
                                        ? "Loading..."
                                        : subscriptionIsActive
                                            ? "Active"
                                            : "Inactive"
                                }
                                color={
                                    subscriptionLoading
                                        ? "default"
                                        : subscriptionIsActive
                                            ? "success"
                                            : "default"
                                }
                                size="small"
                            />
                        </Box>

                        {subscription && (
                            <>
                                <Box
                                    className="membership-item"
                                    sx={{ borderColor: "divider" }}
                                >
                                    <Typography color="text.secondary">
                                        Subscription Start Date
                                    </Typography>

                                    <Typography fontWeight={600}>
                                        {formatDate(subscription.startDate)}
                                    </Typography>
                                </Box>

                                <Box
                                    className="membership-item"
                                    sx={{ borderColor: "divider" }}
                                >
                                    <Typography color="text.secondary">
                                        Subscription End Date
                                    </Typography>

                                    <Typography fontWeight={600}>
                                        {formatDate(subscription.endDate)}
                                    </Typography>
                                </Box>

                                <Box
                                    className="membership-item"
                                    sx={{ borderColor: "divider" }}
                                >
                                    <Typography color="text.secondary">
                                        Days Remaining
                                    </Typography>

                                    <Typography fontWeight={600}>
                                        {subscription.daysRemaining ?? "—"}
                                    </Typography>
                                </Box>
                            </>
                        )}
                    </Box>
                </Paper>
            </Box>

            {/* RECENT ACTIVITY */}

            <Paper
                className="profile-activity-card"
                sx={cardStyle}
            >
                <Box className="profile-card-header">
                    <Box>
                        <Typography variant="h6" fontWeight={700}>
                            Recent Reading Activity
                        </Typography>

                        <Typography
                            variant="body2"
                            color="text.secondary"
                        >
                            Your recently borrowed books.
                        </Typography>
                    </Box>

                    <History
                        sx={{
                            color: "primary.main",
                            fontSize: 28
                        }}
                    />
                </Box>

                <Divider sx={{ my: 2 }} />

                {libraryLoading ? (
                    <Box sx={{ display: "flex", justifyContent: "center", py: 3 }}>
                        <CircularProgress size={28} />
                    </Box>
                ) : loans.length === 0 ? (
                    <Typography
                        color="text.secondary"
                        sx={{ py: 2, textAlign: "center" }}
                    >
                        You haven't borrowed any books yet.
                    </Typography>
                ) : (
                    [...loans]
                        .sort(
                            (a, b) =>
                                new Date(b.checkoutDate || 0) -
                                new Date(a.checkoutDate || 0)
                        )
                        .slice(0, 5)
                        .map((loan) => (
                            <Box
                                className="profile-activity-item"
                                key={loan.id ?? loan.Id}
                                sx={{ borderColor: "divider" }}
                            >
                                <Avatar
                                    sx={{
                                        bgcolor: theme.palette.mode === "light"
                                            ? "#eef2ff"
                                            : "rgba(99, 102, 241, 0.18)",
                                        color: "#6366f1"
                                    }}
                                >
                                    <MenuBook />
                                </Avatar>

                                <Box className="profile-activity-details">
                                    <Typography fontWeight={600}>
                                        {loan.bookTitle || "Unknown Book"}
                                    </Typography>

                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        {loan.bookAuthor || "Unknown Author"}
                                    </Typography>
                                </Box>

                                <Chip
                                    label={
                                        loan.status === "RETURNED"
                                            ? "Returned"
                                            : loan.isOverDue
                                                ? "Overdue"
                                                : loan.status === "CHECKED_OUT"
                                                    ? "Checked Out"
                                                    : loan.status || "Unknown"
                                    }
                                    color={
                                        loan.status === "RETURNED"
                                            ? "info"
                                            : loan.isOverDue
                                                ? "error"
                                                : loan.status === "CHECKED_OUT"
                                                    ? "success"
                                                    : "default"
                                    }
                                    size="small"
                                />
                            </Box>
                        ))
                )}
            </Paper>

            {/* NOTIFICATION */}

            <Snackbar
                open={snackbar.open}
                autoHideDuration={3000}
                onClose={() =>
                    setSnackbar((previous) => ({
                        ...previous,
                        open: false
                    }))
                }
            >
                <Alert
                    severity={snackbar.severity}
                    variant="filled"
                    onClose={() =>
                        setSnackbar((previous) => ({
                            ...previous,
                            open: false
                        }))
                    }
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default Profile;
