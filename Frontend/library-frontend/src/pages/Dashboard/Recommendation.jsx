
import React from "react";
import {
    Box,
    Typography,
    CircularProgress,
    Button
} from "@mui/material";

import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import MenuBookIcon from "@mui/icons-material/MenuBook";

import api from "../../config/api";

const Recommendation = () => {
    const [books, setBooks] = React.useState([]);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState("");

    React.useEffect(() => {
        const fetchRecommendations = async () => {
            try {
                const response = await api.post("/api/books/search", {
                    searchTerm: "",
                    availableOnly: true,
                    page: 0,
                    size: 10,
                    sortBy: "title",
                    sortDirection: "ASC"
                });

                setBooks(response.data.content || []);
            } catch (err) {
                console.error("Failed to fetch recommendations:", err);
                setError("Unable to load recommendations.");
            } finally {
                setLoading(false);
            }
        };

        fetchRecommendations();
    }, []);

    if (loading) {
        return (
            <Box sx={{ display: "flex", justifyContent: "center", py: 5 }}>
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return (
            <Box sx={{ textAlign: "center", py: 5 }}>
                <Typography color="error">{error}</Typography>
            </Box>
        );
    }

    if (books.length === 0) {
        return (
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
                <AutoAwesomeIcon
                    sx={{ fontSize: 48, color: "primary.main" }}
                />

                <Typography variant="h6" fontWeight={600}>
                    No Recommendations Available
                </Typography>

                <Typography color="text.secondary" fontSize="0.9rem">
                    Check back later for available books.
                </Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ width: "100%", py: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 3 }}>
                <AutoAwesomeIcon color="primary" />

                <Typography variant="h6" fontWeight={700}>
                    Recommended Books
                </Typography>
            </Box>

            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: {
                        xs: "1fr",
                        sm: "repeat(2, 1fr)",
                        lg: "repeat(3, 1fr)"
                    },
                    gap: 2
                }}
            >
                {books.map((book) => (
                    <Box
                        key={book.id}
                        sx={{
                            display: "flex",
                            gap: 2,
                            p: 2,
                            border: "1px solid",
                            borderColor: "divider",
                            borderRadius: 3,
                            bgcolor: "background.paper"
                        }}
                    >
                        {book.coverImageUrl ? (
                            <Box
                                component="img"
                                src={book.coverImageUrl}
                                alt={book.title}
                                sx={{
                                    width: 85,
                                    height: 120,
                                    objectFit: "cover",
                                    borderRadius: 1
                                }}
                            />
                        ) : (
                            <Box
                                sx={{
                                    width: 85,
                                    height: 120,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    bgcolor: "action.hover",
                                    borderRadius: 1
                                }}
                            >
                                <MenuBookIcon
                                    sx={{ fontSize: 35, color: "text.secondary" }}
                                />
                            </Box>
                        )}

                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography
                                fontWeight={700}
                                sx={{
                                    overflowWrap: "anywhere",
                                    mb: 0.5
                                }}
                            >
                                {book.title}
                            </Typography>

                            <Typography
                                color="text.secondary"
                                fontSize="0.85rem"
                            >
                                {book.author || "Unknown Author"}
                            </Typography>

                            <Typography
                                color="text.secondary"
                                fontSize="0.8rem"
                                sx={{ mt: 0.5 }}
                            >
                                {book.genreName || "General"}
                            </Typography>

                            <Typography
                                color="success.main"
                                fontSize="0.8rem"
                                fontWeight={600}
                                sx={{ mt: 1 }}
                            >
                                Available
                            </Typography>
                        </Box>
                    </Box>
                ))}
            </Box>
        </Box>
    );
};

export default Recommendation;
