
import { Box, Typography } from "@mui/material";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";

const Recommendation = () => {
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
            <AutoAwesomeIcon
                sx={{
                    fontSize: 48,
                    color: "primary.main"
                }}
            />

            <Typography
                variant="h6"
                sx={{
                    fontWeight: 600,
                    color: "text.primary"
                }}
            >
                Recommended For You
            </Typography>

            <Typography
                sx={{
                    color: "text.secondary",
                    fontSize: "0.9rem"
                }}
            >
                Personalized book recommendations will appear here.
            </Typography>
        </Box>
    );
};

export default Recommendation;
