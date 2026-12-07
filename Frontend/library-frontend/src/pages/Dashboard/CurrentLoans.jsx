
import { useEffect, useState } from "react";
import { Box, Typography, Chip, CircularProgress, Alert } from "@mui/material";
import CurrentLoanCard from "./CurrentLoanCard";
import api from "../../config/api";

const CurrentLoans = () => {
    const [loans, setLoans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchLoans = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get(
                    "/api/book-loans/my?page=0&size=20"
                );

                setLoans(response.data.content || []);
            } catch (err) {
                console.error("Failed to fetch current loans:", err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load your borrowed books."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchLoans();
    }, []);

    return (
        <Box sx={{ width: "100%" }}>

            {/* Section Header */}
            <Box
                sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 2,
                    mb: 3
                }}
            >
                <Box>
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
                        Books You're Currently Reading
                    </Typography>

                    <Typography
                        sx={{
                            color: "text.secondary",
                            fontSize: "0.875rem",
                            mt: 0.5
                        }}
                    >
                        Keep track of your borrowed books and due dates.
                    </Typography>
                </Box>

                <Chip
                    label={`${loans.length} Books`}
                    sx={{
                        fontWeight: 600,
                        color: "primary.main",
                        bgcolor: "action.selected",
                        borderRadius: 5
                    }}
                />
            </Box>

            {/* Loading State */}
            {loading && (
                <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
                    <CircularProgress />
                </Box>
            )}

            {/* Error State */}
            {!loading && error && (
                <Alert severity="error">
                    {error}
                </Alert>
            )}

            {/* Empty State */}
            {!loading && !error && loans.length === 0 && (
                <Alert severity="info">
                    You haven't borrowed any books yet.
                </Alert>
            )}

            {/* Book Cards */}
            {!loading && !error && loans.length > 0 && (
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 1.5
                    }}
                >
                    {loans.map((loan) => (
                        <CurrentLoanCard
                            loan={loan}
                            key={loan.Id}
                        />
                    ))}
                </Box>
            )}

        </Box>
    );
};

export default CurrentLoans;
