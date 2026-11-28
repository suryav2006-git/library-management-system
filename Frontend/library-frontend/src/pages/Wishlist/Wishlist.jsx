
import { useState } from "react";
import { Bookmark, Search } from "@mui/icons-material";
import { Box } from "@mui/material";
import WishlistBookCard from "./WishlistBookCard";
import { useAppTheme } from "../../theme/ThemeContext";
import "./Wishlist.css";

const initialBooks = [
    {
        id: 1,
        title: "Lord of the Mysteries",
        author: "Cuttlefish That Loves Diving",
        category: "Fantasy",
        status: "AVAILABLE",
        coverColor: "purple",
    },
    {
        id: 2,
        title: "Omniscient Reader's Viewpoint",
        author: "Sing Shong",
        category: "Fantasy",
        status: "AVAILABLE",
        coverColor: "blue",
    },
    {
        id: 3,
        title: "The Wings of Fire",
        author: "Tui T. Sutherland",
        category: "Fantasy",
        status: "UNAVAILABLE",
        coverColor: "orange",
    },
    {
        id: 4,
        title: "I'm Not a Regressor",
        author: "Unknown",
        category: "Fantasy",
        status: "AVAILABLE",
        coverColor: "green",
    },
];

const Wishlist = () => {
    const [books, setBooks] = useState(initialBooks);
    const [searchTerm, setSearchTerm] = useState("");

    const { mode } = useAppTheme();
    const isDark = mode === "dark";

    const removeBook = (id) => {
        setBooks((currentBooks) =>
            currentBooks.filter((book) => book.id !== id)
        );
    };

    const filteredBooks = books.filter((book) =>
        `${book.title} ${book.author}`
            .toLowerCase()
            .includes(searchTerm.toLowerCase())
    );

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

            {/* Book Grid */}
            {filteredBooks.length > 0 ? (
                <div className="wishlist-grid">
                    {filteredBooks.map((book) => (
                        <WishlistBookCard
                            key={book.id}
                            book={book}
                            onRemove={removeBook}
                        />
                    ))}
                </div>
            ) : (
                <div className="wishlist-empty">
                    <Bookmark />

                    <h2>No books found</h2>

                    <p>
                        {books.length === 0
                            ? "Your wishlist is empty. Add books you want to read."
                            : "Try searching with another book title or author."}
                    </p>
                </div>
            )}
        </Box>
    );
};

export default Wishlist;
