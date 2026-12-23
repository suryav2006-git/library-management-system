
import { useEffect, useState } from "react";
import { Bookmark, Search } from "@mui/icons-material";
import {
    Alert,
    Box,
    CircularProgress,
    Snackbar,
} from "@mui/material";

import WishlistBookCard from "./WishlistBookCard";
import { useAppTheme } from "../../theme/ThemeContext";
import api from "../../config/api";
import "./Wishlist.css";

const Wishlist = () => {
    const [books, setBooks] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [removingBookId, setRemovingBookId] = useState(null);

    const [snackbar, setSnackbar] = useState({
        open: false,
        message: "",
        severity: "success",
    });

    const { mode } = useAppTheme();
    const isDark = mode === "dark";

    // Fetch Wishlist
    const fetchWishlist = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get(
                "/api/wishlist/my-wishlist?page=0&size=20"
            );

            setBooks(response.data.content || []);

        } catch (err) {
            console.error("Error fetching wishlist:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load your wishlist. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWishlist();
    }, []);

    // Remove Book From Wishlist
    const removeBook = async (bookId) => {
        setRemovingBookId(bookId);
        setError("");

        try {
            await api.delete(`/api/wishlist/remove/${bookId}`);

            setBooks((currentBooks) =>
                currentBooks.filter(
                    (item) => item.book.id !== bookId
                )
            );

            setSnackbar({
                open: true,
                message: "Book removed from your wishlist.",
                severity: "success",
            });

        } catch (err) {
            console.error("Error removing wishlist book:", err);

            setSnackbar({
                open: true,
                message:
                    err.response?.data?.message ||
                    "Unable to remove this book. Please try again.",
                severity: "error",
            });
        } finally {
            setRemovingBookId(null);
        }
    };

    // Search Wishlist
    const filteredBooks = books.filter((item) => {
        const book = item.book;

        return `${book?.title || ""} ${book?.author || ""}`
            .toLowerCase()
            .includes(searchTerm.toLowerCase());
    });

    const wishlistStyles = {
        "--wishlist-paper": isDark ? "#1e293b" : "#ffffff",
        "--wishlist-border": isDark ? "#334155" : "#e5e7eb",
        "--wishlist-secondary": isDark ? "#94a3b8" : "#6b7280",
        "--wishlist-count-bg": isDark ? "#3b2b59" : "#f3e8ff",
        "--wishlist-count-text": isDark ? "#d8b4fe" : "#7e22ce",
        "--wishlist-empty-bg": isDark ? "#1e293b" : "#f9fafb",
    };

    return (
        <Box
            className="wishlist-page"
            sx={{
                ...wishlistStyles,
                bgcolor: "background.default",
                color: "text.primary",
            }}
        >
            {/* Header */}
            <div className="wishlist-header">
                <div>
                    <div className="wishlist-title">
                        <Bookmark className="wishlist-title-icon" />
                        <h1>My Wishlist</h1>
                    </div>

                    <p>Keep track of the books you want to read next.</p>
                </div>

                <div className="wishlist-count">
                    {books.length} Saved Books
                </div>
            </div>

            {/* Search */}
            <div className="wishlist-search">
                <Search />

                <input
                    type="text"
                    placeholder="Search books or authors..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {/* Loading */}
            {loading && (
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "center",
                        py: 6,
                    }}
                >
                    <CircularProgress />
                </Box>
            )}

            {/* Error */}
            {!loading && error && (
                <Alert
                    severity="error"
                    sx={{ mb: 3 }}
                    action={
                        <button onClick={fetchWishlist}>
                            Retry
                        </button>
                    }
                >
                    {error}
                </Alert>
            )}

            {/* Book Grid */}
            {!loading && !error && (
                filteredBooks.length > 0 ? (
                    <div className="wishlist-grid">
                        {filteredBooks.map((item) => (
                            <WishlistBookCard
                                key={item.id}
                                book={item.book}
                                onRemove={removeBook}
                                removing={removingBookId === item.book.id}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="wishlist-empty">
                        <Bookmark />

                        <h2>
                            {books.length === 0
                                ? "Your wishlist is empty"
                                : "No books found"}
                        </h2>

                        <p>
                            {books.length === 0
                                ? "Add books you want to read from the Browse Books page."
                                : "Try searching with another book title or author."}
                        </p>
                    </div>
                )
            )}

            {/* Feedback */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={3000}
                onClose={() =>
                    setSnackbar((previous) => ({
                        ...previous,
                        open: false,
                    }))
                }
                anchorOrigin={{
                    vertical: "bottom",
                    horizontal: "center",
                }}
            >
                <Alert
                    severity={snackbar.severity}
                    variant="filled"
                    onClose={() =>
                        setSnackbar((previous) => ({
                            ...previous,
                            open: false,
                        }))
                    }
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default Wishlist;
