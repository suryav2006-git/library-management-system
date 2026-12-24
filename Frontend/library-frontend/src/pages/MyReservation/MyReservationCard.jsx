
import {
    AccessAlarm,
    Book,
    CalendarMonth,
    CheckCircle,
    Close,
    HourglassBottom,
} from "@mui/icons-material";

import {
    Box,
    Divider,
    Paper,
    Typography,
    Button,
} from "@mui/material";

import { useTheme } from "@mui/material/styles";
import { getStatusColor } from "./getStatusColor";

const MyReservationCard = ({
    reservation,
    onCancel,
    cancelling,
}) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";

    const statusColors = getStatusColor(reservation.status);

    const getStatusIcon = (status) => {
        const icons = {
            PENDING: <HourglassBottom />,
            AVAILABLE: <CalendarMonth />,
            FULFILLED: <CheckCircle />,
            CANCELLED: <Close />,
            EXPIRED: <AccessAlarm />,
        };

        return icons[status] || <AccessAlarm />;
    };

    const timelineItems = [
        {
            date: reservation.reservedAt,
            label: "Reserved",
            icon: <AccessAlarm />,
            color: theme.palette.text.secondary,
        },
        ...(reservation.availableAt
            ? [{
                date: reservation.availableAt,
                label: "Available",
                icon: <CalendarMonth />,
                color: "#16a34a",
            }]
            : []),
        ...(reservation.fulfilledAt
            ? [{
                date: reservation.fulfilledAt,
                label: "Fulfilled",
                icon: <CheckCircle />,
                color: "#3b82f6",
            }]
            : []),
    ];

    return (
        <Paper
            elevation={0}
            sx={{
                height: "100%",
                overflow: "hidden",
                borderRadius: 3,
                bgcolor: "background.paper",
                color: "text.primary",
                border: 1,
                borderColor: "divider",
                boxShadow: isDark
                    ? "0 4px 12px rgba(0,0,0,0.2)"
                    : "0 4px 12px rgba(0,0,0,0.05)",
                transition: "all 0.3s ease",
                "&:hover": {
                    transform: "translateY(-5px)",
                    boxShadow: isDark
                        ? "0 10px 25px rgba(0,0,0,0.35)"
                        : "0 10px 25px rgba(0,0,0,0.12)",
                },
            }}
        >
            {/* Status Banner */}
            <Box
                sx={{
                    p: 1.5,
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    background: isDark
                        ? `linear-gradient(90deg, ${statusColors.dark}, ${statusColors.main})`
                        : `linear-gradient(90deg, ${statusColors.light}, ${statusColors.light})`,
                    color: isDark ? "#ffffff" : statusColors.dark,
                }}
            >
                {getStatusIcon(reservation.status)}

                <Typography
                    variant="body2"
                    fontWeight={700}
                    sx={{
                        letterSpacing: 1,
                        textTransform: "uppercase",
                    }}
                >
                    {reservation.status}
                </Typography>
            </Box>

            <Box sx={{ p: 3 }}>
                {/* Book Header */}
                <Box sx={{ mb: 3 }}>
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 2,
                            mb: 2,
                        }}
                    >
                        <Box
                            sx={{
                                p: 1.5,
                                borderRadius: 2,
                                background:
                                    "linear-gradient(135deg, #6366f1, #9333ea)",
                                color: "#ffffff",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            <Book />
                        </Box>

                        <Box>
                            <Typography
                                variant="caption"
                                color="text.secondary"
                                fontWeight={600}
                            >
                                BOOK ID
                            </Typography>

                            <Typography fontWeight={700}>
                                #{reservation.bookId}
                            </Typography>
                        </Box>
                    </Box>

                    <Typography
                        variant="h6"
                        fontWeight={700}
                        sx={{ lineHeight: 1.4 }}
                    >
                        {reservation.bookTitle}
                    </Typography>
                </Box>

                <Divider sx={{ borderColor: "divider" }} />

                {/* Timeline */}
                <Box sx={{ mt: 3, display: "flex", flexDirection: "column", gap: 2 }}>
                    {timelineItems.map((item) => (
                        <Box
                            key={item.label}
                            sx={{
                                display: "flex",
                                alignItems: "flex-start",
                                gap: 1.5,
                            }}
                        >
                            <Box
                                sx={{
                                    color: item.color,
                                    display: "flex",
                                    mt: 0.3,
                                }}
                            >
                                {item.icon}
                            </Box>

                            <Box>
                                <Typography
                                    variant="caption"
                                    fontWeight={700}
                                    color="text.secondary"
                                    sx={{ textTransform: "uppercase" }}
                                >
                                    {item.label}
                                </Typography>

                                <Typography
                                    variant="body2"
                                    fontWeight={600}
                                    color="text.primary"
                                >
                                    {item.date}
                                </Typography>
                            </Box>
                        </Box>
                    ))}

                    {/* Cancel Reservation */}
                    {reservation.canBeCancelled && (
                    <Button
                        fullWidth
                        variant="outlined"
                        color="error"
                        sx={{ mt: 3 }}
                        disabled={cancelling}
                        onClick={onCancel}
                    >
                        {cancelling ? "Cancelling..." : "Cancel Reservation"}
                    </Button>
                )}
                </Box>
            </Box>
        </Paper>
    );
};

export default MyReservationCard;
