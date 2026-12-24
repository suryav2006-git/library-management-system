
import {
    BookmarkRemove,
    MenuBook,
} from "@mui/icons-material";

import {
    Box,
    Typography,
    CircularProgress,
} from "@mui/material";

const WishlistBookCard = ({ book, onRemove, removing }) => {
    const isAvailable = (book.availableCopies ?? 0) > 0;

    return (
        <Box
            className="wishlist-card"
            sx={{
                color: "text.primary",
            }}
        >
            {/* Book Cover */}
            <div className="wishlist-cover">
                {book.coverImageUrl ? (
                    <img
                        src={book.coverImageUrl}
                        alt={book.title}
                        style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                        }}
                    />
                ) : (
                    <>
                        <MenuBook className="wishlist-cover-icon" />
                        <span>{book.title}</span>
                    </>
                )}
            </div>

            {/* Book Details */}
            <div className="wishlist-card-content">
                <div className="wishlist-book-info">
                    <div>
                        <Typography
                            component="h3"
                            sx={{
                                color: "text.primary",
                            }}
                        >
                            {book.title}
                        </Typography>

                        <Typography
                            component="p"
                            sx={{
                                color: "text.secondary",
                            }}
                        >
                            by {book.author}
                        </Typography>
                    </div>

                    <button
                        className="wishlist-remove"
                        onClick={() => onRemove(book.id)}
                        disabled={removing}
                        title="Remove from wishlist"
                        aria-label={`Remove ${book.title} from wishlist`}
                    >
                        {removing ? (
                            <CircularProgress size={18} />
                        ) : (
                            <BookmarkRemove />
                        )}
                    </button>
                </div>

                {/* Category and Status */}
                <div className="wishlist-card-footer">
                    <span className="wishlist-category">
                        {book.genreName || "Uncategorized"}
                    </span>

                    <span
                        className={`wishlist-status ${
                            isAvailable
                                ? "status-available"
                                : "status-unavailable"
                        }`}
                    >
                        {isAvailable ? "Available" : "Unavailable"}
                    </span>
                </div>
            </div>
        </Box>
    );
};

export default WishlistBookCard;
