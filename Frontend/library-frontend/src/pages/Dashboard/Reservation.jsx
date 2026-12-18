
import React from "react";

import {
    Alert,
    Box,
    Card,
    CardContent,
    Chip,
    CircularProgress,
    Typography
} from "@mui/material";

import EventNoteIcon from "@mui/icons-material/EventNote";
import MenuBookIcon from "@mui/icons-material/MenuBook";

const Reservation = ({
    reservations = [],
    loading = false,
    error = ""
}) => {

    const formatDate = (date) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    return (
        <Box sx={{ width: "100%" }}>

            {/* SECTION HEADER */}
            <Box sx={{ mb: 3 }}>
                <Typography
                    variant="h5"
                    sx={{
                        fontWeight: 700,
                        color: "text.primary",
                        fontSize: {
                            xs: "1.25rem",
                            sm: "1.5rem"
                        }
                    }}
                >
                    Your Reservations
                </Typography>

                <Typography
                    sx={{
                        color: "text.secondary",
                        fontSize: "0.875rem",
                        mt: 0.5
                    }}
                >
                    Track your reserved books and their availability.
                </Typography>
            </Box>

            {/* LOADING */}
            {loading && (
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "center",
                        py: 4
                    }}
                >
                    <CircularProgress />
                </Box>
            )}

            {/* ERROR */}
            {!loading && error && (
                <Alert severity="error">
                    {error}
                </Alert>
            )}

            {/* EMPTY STATE */}
            {!loading && !error && reservations.length === 0 && (
                <Box
                    sx={{
                        minHeight: 220,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        textAlign: "center",
                        gap: 1.5,
                        py: 4
                    }}
                >
                    <EventNoteIcon
                        sx={{
                            fontSize: 48,
                            color: "text.secondary"
                        }}
                    />

                    <Typography variant="h6" fontWeight={600}>
                        No Active Reservations
                    </Typography>

                    <Typography
                        color="text.secondary"
                        fontSize="0.9rem"
                    >
                        Your reserved books will appear here.
                    </Typography>
                </Box>
            )}

            {/* RESERVATION CARDS */}
            {!loading && !error && reservations.length > 0 && (
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 2
                    }}
                >
                    {reservations.map((reservation) => (

                        <Card
                            key={reservation.id}
                            variant="outlined"
                            sx={{
                                borderRadius: 3,
                                bgcolor: "background.paper",
                                color: "text.primary",
                                borderColor: "divider"
                            }}
                        >
                            <CardContent>
                                <Box
                                    sx={{
                                        display: "flex",
                                        alignItems: "flex-start",
                                        gap: 2
                                    }}
                                >

                                    {/* BOOK ICON */}
                                    <Box
                                        sx={{
                                            width: 48,
                                            height: 48,
                                            borderRadius: 2,
                                            bgcolor: "action.selected",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            flexShrink: 0
                                        }}
                                    >
                                        <MenuBookIcon
                                            color="primary"
                                            fontSize="large"
                                        />
                                    </Box>

                                    {/* RESERVATION DETAILS */}
                                    <Box sx={{ flex: 1, minWidth: 0 }}>

                                        <Typography
                                            fontWeight={700}
                                            variant="h6"
                                            sx={{
                                                fontSize: "1rem",
                                                overflowWrap: "anywhere"
                                            }}
                                        >
                                            {reservation.bookTitle || "Unknown Book"}
                                        </Typography>

                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                        >
                                            By {reservation.bookAuthor || "Unknown Author"}
                                        </Typography>

                                        {/* STATUS */}
                                        <Box
                                            sx={{
                                                display: "flex",
                                                flexWrap: "wrap",
                                                gap: 1,
                                                mt: 1.5
                                            }}
                                        >
                                            <Chip
                                                label={reservation.status || "UNKNOWN"}
                                                color="primary"
                                                size="small"
                                            />

                                            {reservation.queuePosition != null && (
                                                <Chip
                                                    label={`Queue Position: ${reservation.queuePosition}`}
                                                    variant="outlined"
                                                    size="small"
                                                />
                                            )}
                                        </Box>

                                        {/* DATES */}
                                        <Box sx={{ mt: 2 }}>

                                            <Typography
                                                variant="caption"
                                                color="text.secondary"
                                                display="block"
                                            >
                                                Reserved At
                                            </Typography>

                                            <Typography variant="body2">
                                                {formatDate(reservation.reservedAt)}
                                            </Typography>

                                            {reservation.availableAt && (
                                                <>
                                                    <Typography
                                                        variant="caption"
                                                        color="text.secondary"
                                                        display="block"
                                                        sx={{ mt: 1 }}
                                                    >
                                                        Available At
                                                    </Typography>

                                                    <Typography variant="body2">
                                                        {formatDate(reservation.availableAt)}
                                                    </Typography>
                                                </>
                                            )}

                                            {reservation.availableUntil && (
                                                <>
                                                    <Typography
                                                        variant="caption"
                                                        color="text.secondary"
                                                        display="block"
                                                        sx={{ mt: 1 }}
                                                    >
                                                        Available Until
                                                    </Typography>

                                                    <Typography variant="body2">
                                                        {formatDate(reservation.availableUntil)}
                                                    </Typography>
                                                </>
                                            )}

                                        </Box>
                                    </Box>
                                </Box>
                            </CardContent>
                        </Card>

                    ))}
                </Box>
            )}

        </Box>
    );
};

export default Reservation;
