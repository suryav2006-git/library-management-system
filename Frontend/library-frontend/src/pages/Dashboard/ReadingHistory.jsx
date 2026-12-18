
import React from "react";
import { Box, Typography, CircularProgress } from "@mui/material";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import api from "../../config/api";

const ReadingHistory = () => {
    const [books, setBooks] = React.useState([]);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState("");

    React.useEffect(() => {
        const fetchReadingHistory = async () => {
            try {
                const response = await api.get(
                    "/api/book-loans/my?page=0&size=20"
                );

                const loans = response.data.content || [];

                const returnedBooks = loans.filter(
                    (loan) => loan.status === "RETURNED"
                );

                // Most recently returned books first
                returnedBooks.sort(
                    (a, b) =>
                        new Date(b.returnDate || 0) -
                        new Date(a.returnDate || 0)
                );

                setBooks(returnedBooks);
            } catch (err) {
                console.error("Failed to fetch reading history:", err);
                setError("Unable to load your reading history.");
            } finally {
                setLoading(false);
            }
        };

        fetchReadingHistory();
    }, []);

    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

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
                <MenuBookIcon
                    sx={{ fontSize: 48, color: "text.secondary" }}
                />

                <Typography
                    variant="h6"
                    sx={{ fontWeight: 600, color: "text.primary" }}
                >
                    Your Reading History
                </Typography>

                <Typography
                    sx={{ color: "text.secondary", fontSize: "0.9rem" }}
                >
                    Books you've completed will appear here.
                </Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ width: "100%", py: 2 }}>
            <Box sx={{ mb: 3 }}>
                <Typography variant="h6" fontWeight={700}>
                    Your Reading History
                </Typography>

                <Typography color="text.secondary" fontSize="0.9rem">
                    {books.length} books returned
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
                        key={book.Id || book.id}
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
                        {book.bookCoverImage ? (
                            <Box
                                component="img"
                                src={book.bookCoverImage}
                                alt={book.bookTitle}
                                sx={{
                                    width: 75,
                                    height: 105,
                                    objectFit: "cover",
                                    borderRadius: 1
                                }}
                            />
                        ) : (
                            <Box
                                sx={{
                                    width: 75,
                                    height: 105,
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

                        <Box sx={{ minWidth: 0 }}>
                            <Typography
                                fontWeight={700}
                                sx={{
                                    overflowWrap: "anywhere",
                                    mb: 0.5
                                }}
                            >
                                {book.bookTitle}
                            </Typography>

                            <Typography
                                color="text.secondary"
                                fontSize="0.85rem"
                            >
                                {book.bookAuthor || "Unknown Author"}
                            </Typography>

                            <Typography
                                color="success.main"
                                fontSize="0.85rem"
                                fontWeight={600}
                                sx={{ mt: 1 }}
                            >
                                Returned
                            </Typography>

                            <Typography
                                color="text.secondary"
                                fontSize="0.8rem"
                                sx={{ mt: 0.5 }}
                            >
                                {formatDate(book.returnDate)}
                            </Typography>
                        </Box>
                    </Box>
                ))}
            </Box>
        </Box>
    );
};

export default ReadingHistory;
