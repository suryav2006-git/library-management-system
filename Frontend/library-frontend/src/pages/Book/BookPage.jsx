
import { Search, Sort } from "@mui/icons-material";

import {
    Alert,
    Box,
    CircularProgress,
    FormControl,
    InputAdornment,
    InputLabel,
    MenuItem,
    Select,
    TextField,
    Typography
} from "@mui/material";

import React from "react";

import api from "../../config/api";
import BookCard from "./BookCard";
import GenreFilter from "./GenreFilter";

const BookPage = () => {

    // Books and API states
    const [books, setBooks] = React.useState([]);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState("");
    const [totalElements, setTotalElements] = React.useState(0);
    const [genres, setGenres] = React.useState([]);

    // Filter states
    const [selectedGenreId, setSelectedGenreId] = React.useState(null);
    const [availabilityFilter, setAvailabilityFilter] = React.useState("ALL");
    const [searchTerm, setSearchTerm] = React.useState("");

    // Sorting states
    const [sortBy, setSortBy] = React.useState("createdAt");
    const [sortDirection, setSortDirection] = React.useState("DESC");

    // Fetch active top-level genres independently
    React.useEffect(() => {
        const fetchGenres = async () => {
            try {
                const response = await api.get("/api/genres/top-level");
                setGenres(response.data || []);
            } catch (err) {
                console.error("Error fetching genres:", err);
            }
        };

        fetchGenres();
    }, []);

    // Fetch books from backend
    React.useEffect(() => {

        const fetchBooks = async () => {

            try {
                setLoading(true);
                setError("");

                const requestData = {
                    searchTerm: searchTerm.trim(),
                    genreId: selectedGenreId,
                    availableOnly: availabilityFilter === "AVAILABLE",
                    checkedOutOnly: availabilityFilter === "CHECKED_OUT",
                    page: 0,
                    size: 10,
                    sortBy,
                    sortDirection
                };

                const response = await api.post(
                    "/api/books/search",
                    requestData
                );

                setBooks(response.data.content || []);
                setTotalElements(response.data.totalElements || 0);

            } catch (err) {

                console.error("Error fetching books:", err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load books. Please try again."
                );

                setBooks([]);
                setTotalElements(0);

            } finally {
                setLoading(false);
            }
        };

        // Debounce search requests
        const timer = setTimeout(fetchBooks, 400);

        return () => clearTimeout(timer);

    }, [
        searchTerm,
        selectedGenreId,
        availabilityFilter,
        sortBy,
        sortDirection
    ]);

    // Genre Filter
    const handleGenreChange = (genreId) => {
        setSelectedGenreId(
            genreId === "" || genreId == null
                ? null
                : Number(genreId)
        );
    };

    // Sorting
    const handleSortChange = (value) => {
        const [field, direction] = value.split("-");

        setSortBy(field);
        setSortDirection(direction.toUpperCase());
    };

    const getCurrentSortValue = () => {
        return `${sortBy}-${sortDirection.toLowerCase()}`;
    };

    // Books are filtered by the backend
    const filteredBooks = books;

    return (

        <Box
            sx={{
                minHeight: "100vh",
                bgcolor: "background.default",
                color: "text.primary"
            }}
        >

            {/* Header */}
            <Box
                sx={{
                    bgcolor: "background.paper",
                    borderBottom: "1px solid",
                    borderColor: "divider",
                    textAlign: "center",
                    py: 5,
                    px: 2
                }}
            >

                <Typography
                    component="h1"
                    sx={{
                        fontSize: {
                            xs: "2rem",
                            sm: "2.5rem"
                        },
                        fontWeight: 700,
                        color: "text.primary",
                        mb: 1
                    }}
                >
                    Browse Our{" "}
                    <Box
                        component="span"
                        sx={{
                            background: "linear-gradient(to right, #4f46e5, #9333ea)",
                            backgroundClip: "text",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent"
                        }}
                    >
                        Collection
                    </Box>
                </Typography>

                <Typography
                    sx={{
                        fontSize: "1.125rem",
                        color: "text.secondary"
                    }}
                >
                    Discover Thousands of Books Across All Genres
                </Typography>

            </Box>

            {/* Main Content */}
            <Box sx={{ px: { xs: 2, sm: 3, lg: 4 }, py: 4 }}>

                <Box
                    sx={{
                        display: "flex",
                        flexDirection: {
                            xs: "column",
                            lg: "row"
                        },
                        gap: 4
                    }}
                >

                    {/* Sidebar Filter */}
                    <Box
                        component="aside"
                        sx={{
                            width: {
                                xs: "100%",
                                lg: 288
                            },
                            flexShrink: 0
                        }}
                    >

                        <Box
                            sx={{
                                display: "flex",
                                flexDirection: "column",
                                gap: 3
                            }}
                        >

                            {/* Genre Filter */}
                            <GenreFilter
                                onGenreSelect={handleGenreChange}
                                genres={genres}
                                selectedGenreId={selectedGenreId}
                            />

                            {/* Availability Filter */}
                            <Box
                                sx={{
                                    bgcolor: "background.paper",
                                    borderRadius: 3,
                                    boxShadow: 2,
                                    p: 2,
                                    border: "1px solid",
                                    borderColor: "divider"
                                }}
                            >

                                <Typography
                                    variant="h6"
                                    sx={{
                                        fontWeight: 700,
                                        color: "text.primary",
                                        mb: 2,
                                        pb: 1.5,
                                        borderBottom: "1px solid",
                                        borderColor: "divider"
                                    }}
                                >
                                    Availability
                                </Typography>

                                <FormControl fullWidth>
                                    <Select
                                        value={availabilityFilter}
                                        onChange={(e) =>
                                            setAvailabilityFilter(e.target.value)
                                        }
                                    >
                                        <MenuItem value="ALL">
                                            All Books
                                        </MenuItem>

                                        <MenuItem value="AVAILABLE">
                                            Available Only
                                        </MenuItem>

                                        <MenuItem value="CHECKED_OUT">
                                            Checked Out
                                        </MenuItem>
                                    </Select>
                                </FormControl>

                            </Box>

                        </Box>

                    </Box>

                    {/* Main Content Area */}
                    <Box
                        component="main"
                        sx={{
                            flex: 1,
                            minWidth: 0
                        }}
                    >

                        {/* Search And Sort */}
                        <Box
                            sx={{
                                display: "flex",
                                flexDirection: {
                                    xs: "column",
                                    md: "row"
                                },
                                gap: 2,
                                mb: 3
                            }}
                        >

                            {/* Search Input */}
                            <TextField
                                fullWidth
                                placeholder="Search by Title, Author, Category..."
                                value={searchTerm}
                                onChange={(e) =>
                                    setSearchTerm(e.target.value)
                                }
                                slotProps={{
                                    input: {
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <Search color="action" />
                                            </InputAdornment>
                                        )
                                    }
                                }}
                            />

                            {/* Sort Dropdown */}
                            <FormControl
                                fullWidth
                                sx={{
                                    maxWidth: {
                                        xs: "100%",
                                        md: 256
                                    }
                                }}
                            >

                                <InputLabel>Sort By</InputLabel>

                                <Select
                                    value={getCurrentSortValue()}
                                    onChange={(e) =>
                                        handleSortChange(e.target.value)
                                    }
                                    label="Sort By"
                                    startAdornment={
                                        <InputAdornment position="start">
                                            <Sort color="action" />
                                        </InputAdornment>
                                    }
                                >
                                    <MenuItem value="title-asc">
                                        Title (A-Z)
                                    </MenuItem>

                                    <MenuItem value="title-desc">
                                        Title (Z-A)
                                    </MenuItem>

                                    <MenuItem value="author-asc">
                                        Author (A-Z)
                                    </MenuItem>

                                    <MenuItem value="author-desc">
                                        Author (Z-A)
                                    </MenuItem>

                                    <MenuItem value="createdAt-asc">
                                        Oldest First
                                    </MenuItem>

                                    <MenuItem value="createdAt-desc">
                                        Newest First
                                    </MenuItem>

                                </Select>

                            </FormControl>

                        </Box>

                        {/* Results Count */}
                        <Typography
                            sx={{
                                color: "text.secondary",
                                fontSize: "0.875rem",
                                mb: 2
                            }}
                        >
                            Showing {filteredBooks.length} of {totalElements} books
                        </Typography>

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
                            <Alert severity="error" sx={{ mb: 3 }}>
                                {error}
                            </Alert>
                        )}

                        {/* Books Grid */}
                        {!loading && !error && (
                            <Box
                                sx={{
                                    display: "grid",
                                    gridTemplateColumns: {
                                        xs: "1fr",
                                        sm: "repeat(2, 1fr)",
                                        lg: "repeat(3, 1fr)"
                                    },
                                    gap: 3
                                }}
                            >
                                {filteredBooks.map((book) => (
                                    <BookCard
                                        key={book.id}
                                        book={book}
                                    />
                                ))}
                            </Box>
                        )}

                        {/* Empty State */}
                        {!loading && !error && filteredBooks.length === 0 && (
                            <Box
                                sx={{
                                    textAlign: "center",
                                    py: 8
                                }}
                            >
                                <Typography
                                    variant="h6"
                                    sx={{
                                        color: "text.primary",
                                        fontWeight: 600
                                    }}
                                >
                                    No books found
                                </Typography>

                                <Typography
                                    sx={{
                                        color: "text.secondary",
                                        mt: 1
                                    }}
                                >
                                    Try changing your search or filters.
                                </Typography>
                            </Box>
                        )}

                    </Box>

                </Box>

            </Box>

        </Box>
    );
};

export default BookPage;
