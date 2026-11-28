
import { useState } from "react";

import {
    Alert,
    Avatar,
    Box,
    Button,
    Chip,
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

import "./Profile.css";

const Profile = () => {
    const theme = useTheme();

    const [isEditing, setIsEditing] = useState(false);

    const [profile, setProfile] = useState({
        name: "Surya",
        email: "surya@example.com",
        phone: "",
        dob: "",
        gender: "",
        address: "",
        memberId: "LIB2026001",
        membershipDate: "January 2026"
    });

    const [snackbar, setSnackbar] = useState(false);

    // Profile Information Update
    const handleChange = (e) => {
        setProfile({
            ...profile,
            [e.target.name]: e.target.value
        });
    };

    // Save Profile
    const handleSave = () => {
        setIsEditing(false);
        setSnackbar(true);
    };

    // Statistics
    const statistics = [
        {
            title: "Books Borrowed",
            value: "25",
            icon: <MenuBook />,
            color: "#6366f1"
        },
        {
            title: "Books Read",
            value: "20",
            icon: <LocalLibrary />,
            color: "#10b981"
        },
        {
            title: "Active Loans",
            value: "3",
            icon: <History />,
            color: "#f59e0b"
        },
        {
            title: "Reservations",
            value: "2",
            icon: <Bookmark />,
            color: "#a855f7"
        }
    ];

    const recentActivity = [
        {
            title: "The Great Gatsby",
            author: "F. Scott Fitzgerald",
            status: "Currently Reading",
            color: "success"
        },
        {
            title: "Atomic Habits",
            author: "James Clear",
            status: "Returned",
            color: "default"
        },
        {
            title: "Rich Dad Poor Dad",
            author: "Robert Kiyosaki",
            status: "Returned",
            color: "default"
        }
    ];

    const cardStyle = {
        bgcolor: "background.paper",
        color: "text.primary",
        borderColor: "divider"
    };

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
                        {profile.name.charAt(0).toUpperCase()}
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
                                label="Active Member"
                                color="success"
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
                    onClick={() => setIsEditing(!isEditing)}
                    className="profile-edit-button"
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
                    <Grid item xs={12} sm={6} md={3} key={index}>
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
                            disabled={!isEditing}
                            fullWidth
                        />

                        <TextField
                            label="Email Address"
                            name="email"
                            value={profile.email}
                            onChange={handleChange}
                            disabled={!isEditing}
                            fullWidth
                        />

                        <TextField
                            label="Phone Number"
                            name="phone"
                            value={profile.phone}
                            onChange={handleChange}
                            disabled={!isEditing}
                            fullWidth
                        />

                        <TextField
                            label="Date of Birth"
                            name="dob"
                            type="date"
                            value={profile.dob}
                            onChange={handleChange}
                            disabled={!isEditing}
                            fullWidth
                            slotProps={{
                                inputLabel: {
                                    shrink: true
                                }
                            }}
                        />

                        <TextField
                            label="Gender"
                            name="gender"
                            value={profile.gender}
                            onChange={handleChange}
                            disabled={!isEditing}
                            fullWidth
                        />

                        <TextField
                            label="Address"
                            name="address"
                            value={profile.address}
                            onChange={handleChange}
                            disabled={!isEditing}
                            fullWidth
                        />
                    </Box>

                    {isEditing && (
                        <Button
                            variant="contained"
                            startIcon={<Save />}
                            onClick={handleSave}
                            className="profile-save-button"
                        >
                            Save Changes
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
                                {profile.memberId}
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
                                {profile.membershipDate}
                            </Typography>
                        </Box>

                        <Box
                            className="membership-item"
                            sx={{ borderColor: "divider" }}
                        >
                            <Typography color="text.secondary">
                                Account Status
                            </Typography>

                            <Chip
                                label="Active"
                                color="success"
                                size="small"
                            />
                        </Box>

                        <Box
                            className="membership-item"
                            sx={{ borderColor: "divider" }}
                        >
                            <Typography color="text.secondary">
                                Membership Type
                            </Typography>

                            <Typography fontWeight={600}>
                                Standard Member
                            </Typography>
                        </Box>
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

                {recentActivity.map((book, index) => (
                    <Box
                        className="profile-activity-item"
                        key={index}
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
                                {book.title}
                            </Typography>

                            <Typography
                                variant="body2"
                                color="text.secondary"
                            >
                                {book.author}
                            </Typography>
                        </Box>

                        <Chip
                            label={book.status}
                            color={book.color}
                            size="small"
                        />
                    </Box>
                ))}
            </Paper>

            {/* SUCCESS MESSAGE */}

            <Snackbar
                open={snackbar}
                autoHideDuration={3000}
                onClose={() => setSnackbar(false)}
            >
                <Alert
                    severity="success"
                    variant="filled"
                    onClose={() => setSnackbar(false)}
                >
                    Profile updated successfully!
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default Profile;
