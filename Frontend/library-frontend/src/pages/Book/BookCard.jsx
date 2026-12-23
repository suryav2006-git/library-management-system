
import { Person, MenuBook, BookmarkAdd } from "@mui/icons-material";
import { useNavigate } from "react-router";
import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    Typography
} from "@mui/material";

import React from "react";
import api from "../../config/api";

const BookCard = ({ book }) => {

    const [open, setOpen] = React.useState(false);
    const [selectedBook, setSelectedBook] = React.useState(null);

    const [loading, setLoading] = React.useState(false);
    const [error, setError] = React.useState("");

    const navigate = useNavigate();

    // Subscription states
    const [subscription, setSubscription] = React.useState(null);
    const [checkingSubscription, setCheckingSubscription] = React.useState(false);
    const [subscriptionError, setSubscriptionError] = React.useState("");

    // Checkout states
    const [checkingOut, setCheckingOut] = React.useState(false);
    const [checkoutError, setCheckoutError] = React.useState("");
    const [checkoutSuccess, setCheckoutSuccess] = React.useState("");

    // Current user's active loan state
    const [alreadyCheckedOut, setAlreadyCheckedOut] = React.useState(false);
    const [checkingLoan, setCheckingLoan] = React.useState(false);

    // Reservation states
    const [reserving, setReserving] = React.useState(false);
    const [reservationError, setReservationError] = React.useState("");
    const [reservationSuccess, setReservationSuccess] = React.useState("");

    // Wishlist states
    const [addingToWishlist, setAddingToWishlist] = React.useState(false);
    const [wishlistError, setWishlistError] = React.useState("");
    const [wishlistSuccess, setWishlistSuccess] = React.useState("");

    // Fetch Book Details
    const fetchBookDetails = async () => {
        const response = await api.get(`/api/books/${book.id}`);
        setSelectedBook(response.data);
    };

    // Check whether the current user already has an active loan for this book
    const checkExistingLoan = async () => {
        setCheckingLoan(true);

        try {
            const response = await api.get(
                "/api/book-loans/my",
                {
                    params: {
                        page: 0,
                        size: 100
                    }
                }
            );

            const loans = response.data.content || [];

            const existingLoan = loans.some(
                (loan) =>
                    loan.bookId === book.id &&
                    ["CHECKED_OUT", "OVERDUE"].includes(loan.status)
            );

            setAlreadyCheckedOut(existingLoan);

        } catch (err) {
            console.error("Error checking existing loan:", err);
        } finally {
            setCheckingLoan(false);
        }
    };

    // Fetch Active Subscription
    const fetchSubscription = async () => {
        setCheckingSubscription(true);
        setSubscriptionError("");
        setSubscription(null);

        try {
            const response = await api.get("/api/subscriptions/user/active");

            setSubscription(response.data);

        } catch (err) {

            console.error("Error fetching subscription:", err);

            setSubscriptionError(
                err.response?.data?.message ||
                "Unable to verify your subscription."
            );

        } finally {
            setCheckingSubscription(false);
        }
    };

    // Open Book Details
    const handleViewDetails = async () => {

        setOpen(true);
        setLoading(true);

        setError("");
        setCheckoutError("");
        setCheckoutSuccess("");

        setSelectedBook(null);

        // Fetch book details, subscription, and existing loan independently
        const results = await Promise.allSettled([
            fetchBookDetails(),
            fetchSubscription(),
            checkExistingLoan()
        ]);

        if (results[0].status === "rejected") {

            console.error("Error fetching book details:", results[0].reason);

            setError(
                results[0].reason.response?.data?.message ||
                "Unable to load book details. Please try again."
            );
        }

        setLoading(false);
    };

    // Checkout Book
    const handleCheckout = async () => {

        if (!selectedBook || !subscription) return;

        setCheckingOut(true);
        setCheckoutError("");
        setCheckoutSuccess("");

        try {

            await api.post("/api/book-loans/checkout", {
                bookId: selectedBook.id,
                checkoutDays: subscription.maxDaysPerBook,
                notes: "Book checked out by user"
            });

            setCheckoutSuccess(
                `${selectedBook.title} checked out successfully!`
            );

            setAlreadyCheckedOut(true);

            // Refresh book details to update available copies
            await fetchBookDetails();

        } catch (err) {

            console.error("Checkout error:", err);

            setCheckoutError(
                err.response?.data?.message ||
                "Unable to checkout this book. Please try again."
            );

        } finally {
            setCheckingOut(false);
        }
    };

    // Reserve Book
    const handleReservation = async () => {

        if (!selectedBook || hasAvailableCopies) return;

        setReserving(true);
        setReservationError("");
        setReservationSuccess("");

        try {

            await api.post("/api/reservations", {
                bookId: selectedBook.id,
                notes: "Reservation created by user"
            });

            setReservationSuccess(
                `${selectedBook.title} reserved successfully!`
            );

        } catch (err) {

            console.error("Reservation error:", err);

            setReservationError(
                err.response?.data?.message ||
                "Unable to reserve this book. Please try again."
            );

        } finally {
            setReserving(false);
        }
    };

    // Add Book To Wishlist
    const handleAddToWishlist = async () => {
        if (!selectedBook) return;

        setAddingToWishlist(true);
        setWishlistError("");
        setWishlistSuccess("");

        try {
            await api.post(
                `/api/wishlist/add/${selectedBook.id}`,
                null,
                {
                    params: {
                        notes: "Added to wishlist by user"
                    }
                }
            );

            setWishlistSuccess(
                `${selectedBook.title} added to your wishlist!`
            );

        } catch (err) {
            console.error("Wishlist error:", err);

            setWishlistError(
                err.response?.data?.message ||
                "Unable to add this book to your wishlist. Please try again."
            );

        } finally {
            setAddingToWishlist(false);
        }
    };

    // Close Dialog
    const handleClose = () => {

        if (checkingOut) return;

        setOpen(false);
        setSelectedBook(null);

        setError("");
        setSubscription(null);
        setSubscriptionError("");

        setCheckoutError("");
        setCheckoutSuccess("");
    };

    const bookDetails = selectedBook;

    const hasValidSubscription =
        subscription?.isActive === true &&
        subscription?.isValid === true &&
        subscription?.isExpired === false;

    const hasAvailableCopies =
        (bookDetails?.availableCopies ?? 0) > 0;

    return (
        <>
            {/* Book Card */}
            <Box
                className="group"
                sx={{
                    bgcolor: "background.paper",
                    border: "1px solid",
                    borderColor: "divider",
                    borderRadius: 3,
                    overflow: "hidden",
                    cursor: "pointer",
                    boxShadow: 2,
                    transition: "all 0.3s ease",
                    "&:hover": {
                        boxShadow: 5,
                        transform: "translateY(-4px)",
                        borderColor: "primary.main"
                    }
                }}
            >

                {/* Book Cover Image */}
                <Box
                    sx={{
                        position: "relative",
                        height: 256,
                        background: "linear-gradient(135deg, #eef2ff, #f3e8ff)",
                        overflow: "hidden"
                    }}
                >
                    {book.coverImageUrl ? (
                        <Box
                            component="img"
                            src={book.coverImageUrl}
                            alt={book.title}
                            sx={{
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                                transition: "transform 0.3s ease",
                                ".group:hover &": {
                                    transform: "scale(1.05)"
                                }
                            }}
                        />
                    ) : (
                        <Box
                            sx={{
                                height: "100%",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center"
                            }}
                        >
                            <MenuBook sx={{ fontSize: 80, color: "grey.400" }} />
                        </Box>
                    )}
                </Box>

                {/* Book Details */}
                <Box sx={{ p: 2.5 }}>

                    <Typography
                        component="h3"
                        sx={{
                            fontSize: "1.125rem",
                            fontWeight: 700,
                            color: "text.primary",
                            mb: 1,
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                            transition: "color 0.2s",
                            ".group:hover &": {
                                color: "primary.main"
                            }
                        }}
                    >
                        {book.title}
                    </Typography>

                    {/* Author */}
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                            color: "text.secondary",
                            mb: 2
                        }}
                    >
                        <Person sx={{ fontSize: 16 }} />

                        <Typography
                            variant="body2"
                            sx={{
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap"
                            }}
                        >
                            {book.author}
                        </Typography>
                    </Box>

                    {/* ISBN & Copies Info */}
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 1,
                            color: "text.secondary",
                            fontSize: "0.75rem",
                            mb: 2,
                            flexWrap: "wrap"
                        }}
                    >
                        <span>ISBN: {book.isbn}</span>

                        <span>
                            {book.availableCopies} / {book.totalCopies} Copies
                        </span>
                    </Box>

                    {/* Description Preview */}
                    {book.description && (
                        <Typography
                            sx={{
                                fontSize: "0.875rem",
                                color: "text.secondary",
                                mb: 2,
                                display: "-webkit-box",
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: "vertical",
                                overflow: "hidden"
                            }}
                        >
                            {book.description}
                        </Typography>
                    )}

                    {/* View Details Button */}
                    <Button
                        variant="outlined"
                        fullWidth
                        onClick={handleViewDetails}
                        sx={{
                            textTransform: "none",
                            borderColor: "primary.main",
                            color: "primary.main",
                            fontWeight: 600,
                            "&:hover": {
                                borderColor: "primary.dark",
                                bgcolor: "action.hover"
                            }
                        }}
                    >
                        View Details
                    </Button>

                </Box>

            </Box>

            {/* Book Details Dialog */}
            <Dialog
                open={open}
                onClose={handleClose}
                fullWidth
                maxWidth="md"
                scroll="paper"
            >

                <DialogTitle sx={{ fontWeight: 700 }}>
                    Book Details
                </DialogTitle>

                <Divider />

                <DialogContent>

                    {/* Loading */}
                    {loading && (
                        <Box
                            sx={{
                                display: "flex",
                                justifyContent: "center",
                                py: 6
                            }}
                        >
                            <CircularProgress />
                        </Box>
                    )}

                    {/* Error */}
                    {error && (
                        <Alert severity="error">
                            {error}
                        </Alert>
                    )}

                    {/* Book Information */}
                    {!loading && !error && bookDetails && (

                        <Box
                            sx={{
                                display: "flex",
                                flexDirection: {
                                    xs: "column",
                                    sm: "row"
                                },
                                gap: 3
                            }}
                        >

                            {/* Book Cover */}
                            <Box
                                sx={{
                                    width: {
                                        xs: "100%",
                                        sm: 220
                                    },
                                    flexShrink: 0
                                }}
                            >
                                {bookDetails.coverImageUrl ? (
                                    <Box
                                        component="img"
                                        src={bookDetails.coverImageUrl}
                                        alt={bookDetails.title}
                                        sx={{
                                            width: "100%",
                                            maxHeight: 320,
                                            objectFit: "contain",
                                            borderRadius: 2
                                        }}
                                    />
                                ) : (
                                    <Box
                                        sx={{
                                            height: 250,
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            bgcolor: "action.hover",
                                            borderRadius: 2
                                        }}
                                    >
                                        <MenuBook sx={{ fontSize: 80 }} />
                                    </Box>
                                )}
                            </Box>

                            {/* Book Information */}
                            <Box sx={{ flex: 1, minWidth: 0 }}>

                                <Typography
                                    variant="h5"
                                    sx={{
                                        fontWeight: 700,
                                        mb: 1
                                    }}
                                >
                                    {bookDetails.title}
                                </Typography>

                                <Typography
                                    color="text.secondary"
                                    sx={{ mb: 2 }}
                                >
                                    By {bookDetails.author}
                                </Typography>

                                <Chip
                                    label={bookDetails.genreName || "Uncategorized"}
                                    color="primary"
                                    size="small"
                                    sx={{ mb: 2 }}
                                />

                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    sx={{
                                        lineHeight: 1.8,
                                        mb: 2
                                    }}
                                >
                                    {bookDetails.description || "No description available."}
                                </Typography>

                                <Divider sx={{ my: 2 }} />

                                {/* Additional Details */}
                                <Box
                                    sx={{
                                        display: "grid",
                                        gridTemplateColumns: {
                                            xs: "1fr",
                                            sm: "1fr 1fr"
                                        },
                                        gap: 2
                                    }}
                                >

                                    <Box>
                                        <Typography variant="caption" color="text.secondary">
                                            ISBN
                                        </Typography>
                                        <Typography fontWeight={600}>
                                            {bookDetails.isbn || "N/A"}
                                        </Typography>
                                    </Box>

                                    <Box>
                                        <Typography variant="caption" color="text.secondary">
                                            Publisher
                                        </Typography>
                                        <Typography fontWeight={600}>
                                            {bookDetails.publisher || "N/A"}
                                        </Typography>
                                    </Box>

                                    <Box>
                                        <Typography variant="caption" color="text.secondary">
                                            Language
                                        </Typography>
                                        <Typography fontWeight={600}>
                                            {bookDetails.language || "N/A"}
                                        </Typography>
                                    </Box>

                                    <Box>
                                        <Typography variant="caption" color="text.secondary">
                                            Pages
                                        </Typography>
                                        <Typography fontWeight={600}>
                                            {bookDetails.pages ?? "N/A"}
                                        </Typography>
                                    </Box>

                                    <Box>
                                        <Typography variant="caption" color="text.secondary">
                                            Published Date
                                        </Typography>
                                        <Typography fontWeight={600}>
                                            {bookDetails.publishedDate || "N/A"}
                                        </Typography>
                                    </Box>

                                    <Box>
                                        <Typography variant="caption" color="text.secondary">
                                            Price
                                        </Typography>
                                        <Typography fontWeight={600}>
                                            {bookDetails.price != null
                                                ? `₹${bookDetails.price}`
                                                : "N/A"}
                                        </Typography>
                                    </Box>

                                    <Box>
                                        <Typography variant="caption" color="text.secondary">
                                            Total Copies
                                        </Typography>
                                        <Typography fontWeight={600}>
                                            {bookDetails.totalCopies ?? 0}
                                        </Typography>
                                    </Box>

                                    <Box>
                                        <Typography variant="caption" color="text.secondary">
                                            Available Copies
                                        </Typography>
                                        <Typography
                                            fontWeight={600}
                                            color={
                                                bookDetails.availableCopies > 0
                                                    ? "success.main"
                                                    : "error.main"
                                            }
                                        >
                                            {bookDetails.availableCopies ?? 0}
                                        </Typography>
                                    </Box>

                                </Box>

                                <Divider sx={{ my: 2 }} />

                                {/* Subscription Information */}
                                <Typography fontWeight={700} sx={{ mb: 1 }}>
                                    Borrowing Information
                                </Typography>

                                {checkingSubscription && (
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                        <CircularProgress size={18} />
                                        <Typography variant="body2" color="text.secondary">
                                            Checking subscription...
                                        </Typography>
                                    </Box>
                                )}

                                {subscriptionError && (
                                    <Alert severity="error" sx={{ mb: 2 }}>
                                        {subscriptionError}
                                    </Alert>
                                )}

                                {!checkingSubscription && hasValidSubscription && (
                                    <Alert severity="success" sx={{ mb: 2 }}>
                                        Active Plan: {subscription.planName}
                                        <br />
                                        Maximum checkout duration: {subscription.maxDaysPerBook} days
                                        <br />
                                        Maximum allowed books: {subscription.maxBooksAllowed}
                                    </Alert>
                                )}

                                {!checkingSubscription &&
                                    subscription &&
                                    !hasValidSubscription && (
                                        <Alert severity="warning" sx={{ mb: 2 }}>
                                            Your subscription is inactive or expired.
                                            Please activate a valid subscription to borrow books.
                                        </Alert>
                                    )}

                                {/* Checkout Messages */}
                                {checkoutSuccess && (
                                    <Alert severity="success" sx={{ mb: 2 }}>
                                        {checkoutSuccess}
                                    </Alert>
                                )}

                                {checkoutError && (
                                    <Alert severity="error" sx={{ mb: 2 }}>
                                        {checkoutError}
                                    </Alert>
                                )}

                                {/* Reservation Messages */}
                                {reservationSuccess && (
                                    <Alert severity="success" sx={{ mb: 2 }}>
                                        {reservationSuccess}
                                    </Alert>
                                )}

                                {reservationError && (
                                    <Alert severity="error" sx={{ mb: 2 }}>
                                        {reservationError}
                                    </Alert>
                                )}

                                {/* Wishlist Messages */}
                                {wishlistSuccess && (
                                    <Alert severity="success" sx={{ mb: 2 }}>
                                        {wishlistSuccess}
                                    </Alert>
                                )}

                                {wishlistError && (
                                    <Alert severity="error" sx={{ mb: 2 }}>
                                        {wishlistError}
                                    </Alert>
                                )}

                            </Box>

                        </Box>
                    )}

                </DialogContent>

                <DialogActions sx={{ p: 2, gap: 1 }}>

                    <Button
                        variant="outlined"
                        color="secondary"
                        startIcon={<BookmarkAdd />}
                        disabled={addingToWishlist || !!wishlistSuccess}
                        onClick={handleAddToWishlist}
                    >
                        {addingToWishlist
                            ? "Adding..."
                            : wishlistSuccess
                                ? "Added to Wishlist"
                                : "Add to Wishlist"}
                    </Button>

                    {/* Checkout / Reservation Button */}
                    {!loading && !error && bookDetails && (
                        checkingLoan ? (
                            <Button
                                variant="contained"
                                disabled
                            >
                                Checking Loan...
                            </Button>
                        ) : alreadyCheckedOut ? (
                            <Button
                                variant="contained"
                                color="success"
                                disabled
                            >
                                Already Checked Out
                            </Button>
                        ) : hasAvailableCopies ? (
                            <Button
                                variant="contained"
                                color="primary"
                                disabled={
                                    checkingOut ||
                                    checkingSubscription ||
                                    !hasValidSubscription
                                }
                                onClick={handleCheckout}
                            >
                                {checkingOut ? "Checking Out..." : "Checkout Book"}
                            </Button>
                        ) : (
                            <Button
                                variant="contained"
                                color="secondary"
                                disabled={reserving}
                                onClick={handleReservation}
                            >
                                {reserving ? "Reserving..." : "Reserve Book"}
                            </Button>
                        )
                    )}

                    {checkoutSuccess && (
                    <Button
                        variant="contained"
                        color="success"
                        onClick={() => {
                            handleClose();
                            navigate("/my-loans");
                        }}
                    >
                        View My Loans
                    </Button>
                    )}

                    <Button
                        onClick={handleClose}
                        variant="outlined"
                        disabled={checkingOut}
                    >
                        Close
                    </Button>

                </DialogActions>

            </Dialog>
        </>
    );
};

export default BookCard;
