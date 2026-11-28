
import {
    BookmarkRemove,
    MenuBook,
} from "@mui/icons-material";
import { Box, Typography } from "@mui/material";

const WishlistBookCard = ({ book, onRemove }) => {
    return (
        <Box
            className="wishlist-card"
            sx={{
                color: "text.primary",
            }}
        >
            {/* Book Cover */}
            <div className={`wishlist-cover cover-${book.coverColor}`}>
                <MenuBook className="wishlist-cover-icon" />

                <span>{book.title}</span>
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
                        title="Remove from wishlist"
                        aria-label={`Remove ${book.title} from wishlist`}
                    >
                        <BookmarkRemove />
                    </button>
                </div>

                {/* Category and Status */}
                <div className="wishlist-card-footer">
                    <span className="wishlist-category">
                        {book.category}
                    </span>

                    <span
                        className={`wishlist-status ${book.status === "AVAILABLE"
                                ? "status-available"
                                : "status-unavailable"
                            }`}
                    >
                        {book.status === "AVAILABLE"
                            ? "Available"
                            : "Unavailable"}
                    </span>
                </div>
            </div>
        </Box>
    );
};

export default WishlistBookCard;
