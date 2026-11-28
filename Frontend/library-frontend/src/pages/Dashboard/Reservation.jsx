
import { Box, Typography } from "@mui/material";
import EventNoteIcon from "@mui/icons-material/EventNote";

const Reservation = () => {
    return (
        <Box
            sx={{
                width: "100%",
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

            <Typography
                variant="h6"
                sx={{
                    fontWeight: 600,
                    color: "text.primary"
                }}
            >
                Your Reservations
            </Typography>

            <Typography
                sx={{
                    color: "text.secondary",
                    fontSize: "0.9rem"
                }}
            >
                Your reserved books will appear here.
            </Typography>
        </Box>
    );
};

export default Reservation;
