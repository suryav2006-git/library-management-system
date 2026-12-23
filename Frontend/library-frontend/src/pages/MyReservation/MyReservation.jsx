
import React, { useEffect, useState } from "react";

import {
    AccessAlarm,
    Book,
    CalendarToday,
} from "@mui/icons-material";

import {
    Box,
    Typography,
    Paper,
    Grid,
    Tabs,
    Tab,
    CircularProgress,
    Alert,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Snackbar,
} from "@mui/material";

// import { useTheme } from "@mui/material/styles";

import api from "../../config/api";
import MyReservationCard from "./MyReservationCard";
import { tabs } from "./tabs";

const MyReservation = () => {
    // const theme = useTheme();

    const [activeTab, setActiveTab] = useState(0);
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [selectedReservation, setSelectedReservation] = useState(null);
    const [cancelling, setCancelling] = useState(false);
    const [notification, setNotification] = useState({
        open: false,
        message: "",
        severity: "success",
    });

    // Fetch logged-in user's reservations
    const fetchReservations = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/api/reservations/my", {
                params: {
                    page: 0,
                    size: 20,
                    sortBy: "reservedAt",
                    sortDirection: "DESC",
                },
            });

            setReservations(response.data.content || []);

        } catch (err) {
            console.error("Failed to fetch reservations:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load reservations. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReservations();
    }, []);

    // Statistics from actual backend data
    const stats = [
        {
            title: "Total Reservations",
            value: reservations.length,
            icon: <Book />,
            color: "#7c3aed",
        },
        {
            title: "Active Reservations",
            value: reservations.filter(
                (reservation) =>
                    reservation.status === "PENDING" ||
                    reservation.status === "AVAILABLE"
            ).length,
            icon: <AccessAlarm />,
            color: "#f59e0b",
        },
        {
            title: "Available Books",
            value: reservations.filter(
                (reservation) =>
                    reservation.status === "AVAILABLE"
            ).length,
            icon: <CalendarToday />,
            color: "#16a34a",
        },
    ];

    const selectedStatus = tabs[activeTab].status;

    const filteredReservations =
        selectedStatus === "ALL"
            ? reservations
            : reservations.filter(
                (reservation) =>
                    reservation.status === selectedStatus
            );

    // Open confirmation dialog
    const handleCancelReservation = (reservation) => {
        setSelectedReservation(reservation);
    };

    // Close confirmation dialog
    const handleCloseCancelDialog = () => {
        if (cancelling) return;
        setSelectedReservation(null);
    };

    // Confirm cancellation
    const confirmCancelReservation = async () => {
        if (!selectedReservation || cancelling) return;

        try {
            setCancelling(true);

            await api.delete(
                `/api/reservations/${selectedReservation.id}`
            );

            setSelectedReservation(null);

            setNotification({
                open: true,
                message: "Reservation cancelled successfully!",
                severity: "success",
            });

            await fetchReservations();

        } catch (err) {
            console.error("Cancellation failed:", err);

            setNotification({
                open: true,
                message:
                    err.response?.data?.message ||
                    "Unable to cancel reservation. Please try again.",
                severity: "error",
            });

        } finally {
            setCancelling(false);
        }
    };

    return (
        <Box
            sx={{
                p: { xs: 2, md: 3 },
                minHeight: "100vh",
                bgcolor: "background.default",
                color: "text.primary",
            }}
        >
            {/* Header */}
            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" fontWeight={700} gutterBottom>
                    My Reservations
                </Typography>

                <Typography color="text.secondary">
                    Track and manage your book reservations.
                </Typography>
            </Box>

            {/* Statistics */}
            <Grid container spacing={2} sx={{ mb: 4 }}>
                {stats.map((stat) => (
                    <Grid size={{ xs: 12, sm: 6, md: 4 }} key={stat.title}>
                        <Paper
                            elevation={0}
                            sx={{
                                p: 3,
                                borderRadius: 3,
                                bgcolor: "background.paper",
                                border: 1,
                                borderColor: "divider",
                                height: "100%",
                            }}
                        >
                            <Box
                                sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    gap: 2,
                                }}
                            >
                                <Box>
                                    <Typography
                                        color="text.secondary"
                                        variant="body2"
                                    >
                                        {stat.title}
                                    </Typography>

                                    <Typography
                                        variant="h4"
                                        fontWeight={700}
                                        sx={{ mt: 1 }}
                                    >
                                        {stat.value}
                                    </Typography>
                                </Box>

                                <Box
                                    sx={{
                                        width: 48,
                                        height: 48,
                                        borderRadius: 2,
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        bgcolor: `${stat.color}20`,
                                        color: stat.color,
                                    }}
                                >
                                    {stat.icon}
                                </Box>
                            </Box>
                        </Paper>
                    </Grid>
                ))}
            </Grid>

            {/* Reservation Tabs */}
            <Paper
                elevation={0}
                sx={{
                    mb: 3,
                    borderRadius: 3,
                    bgcolor: "background.paper",
                    border: 1,
                    borderColor: "divider",
                }}
            >
                <Tabs
                    value={activeTab}
                    onChange={(event, newValue) => setActiveTab(newValue)}
                    variant="scrollable"
                    scrollButtons="auto"
                    allowScrollButtonsMobile
                    sx={{
                        px: 1,
                        "& .MuiTab-root": {
                            textTransform: "none",
                            fontWeight: 600,
                            minHeight: 60,
                        },
                    }}
                >
                    {tabs.map((tab) => (
                        <Tab
                            key={tab.status}
                            icon={tab.icon}
                            iconPosition="start"
                            label={tab.label}
                        />
                    ))}
                </Tabs>
            </Paper>

            {/* Loading */}
            {loading && (
                <Box
                    display="flex"
                    justifyContent="center"
                    py={5}
                >
                    <CircularProgress />
                </Box>
            )}

            {/* Error */}
            {!loading && error && (
                <Alert severity="error">
                    {error}
                </Alert>
            )}

            {/* Reservation Cards */}
            {!loading && !error && (
                filteredReservations.length > 0 ? (
                    <Grid container spacing={3}>
                        {filteredReservations.map((reservation) => (
                            <Grid
                                item
                                xs={12}
                                md={6}
                                lg={4}
                                key={reservation.id}
                            >
                                <MyReservationCard
                                    reservation={reservation}
                                    onCancel={() => handleCancelReservation(reservation)}
                                    cancelling={cancelling && selectedReservation?.id === reservation.id}
                                />
                            </Grid>
                        ))}
                    </Grid>
                ) : (
                    <Paper
                        elevation={0}
                        sx={{
                            p: 5,
                            textAlign: "center",
                            borderRadius: 3,
                            bgcolor: "background.paper",
                            border: 1,
                            borderColor: "divider",
                        }}
                    >
                        <Typography variant="h6" fontWeight={600}>
                            No Reservations Found
                        </Typography>

                        <Typography color="text.secondary" sx={{ mt: 1 }}>
                            There are no reservations under this category.
                        </Typography>
                    </Paper>
                )
            )}


        {/* Cancellation Confirmation Dialog */}
        <Dialog
            open={Boolean(selectedReservation)}
            onClose={handleCloseCancelDialog}
            maxWidth="xs"
            fullWidth
        >
            <DialogTitle fontWeight={700}>
                Cancel Reservation?
            </DialogTitle>

            <DialogContent>
                <DialogContentText>
                    Are you sure you want to cancel your reservation for{" "}
                    <strong>{selectedReservation?.bookTitle}</strong>?
                    This action cannot be undone.
                </DialogContentText>
            </DialogContent>

            <DialogActions sx={{ p: 2 }}>
                <Button
                    onClick={handleCloseCancelDialog}
                    disabled={cancelling}
                    color="inherit"
                >
                    Keep Reservation
                </Button>

                <Button
                    onClick={confirmCancelReservation}
                    disabled={cancelling}
                    color="error"
                    variant="contained"
                >
                    {cancelling ? "Cancelling..." : "Confirm Cancellation"}
                </Button>
            </DialogActions>
        </Dialog>

        {/* Success / Error Notification */}
        <Snackbar
            open={notification.open}
            autoHideDuration={4000}
            onClose={() =>
                setNotification((prev) => ({ ...prev, open: false }))
            }
            anchorOrigin={{
                vertical: "bottom",
                horizontal: "right",
            }}
        >
            <Alert
                severity={notification.severity}
                variant="filled"
                onClose={() =>
                    setNotification((prev) => ({ ...prev, open: false }))
                }
            >
                {notification.message}
            </Alert>
        </Snackbar>

        </Box>
    );
};

export default MyReservation;
