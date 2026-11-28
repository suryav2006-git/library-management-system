
import { Search, Sort } from "@mui/icons-material";

import {
	Box,
	FormControl,
	InputAdornment,
	InputLabel,
	MenuItem,
	Select,
	TextField,
	Typography
} from "@mui/material";

import React from "react";

import BookCard from "./BookCard";
import GenreFilter from "./GenreFilter";

const genres = [
	{
		active: true,
		bookCount: 0,
		code: "FICTION",
		id: 1,
		name: "Fiction"
	},
	{
		active: true,
		bookCount: 0,
		code: "NON_FICTION",
		id: 2,
		name: "Non-Fiction"
	},
	{
		active: true,
		bookCount: 0,
		code: "MYSTERY",
		id: 3,
		name: "Mystery"
	},
	{
		active: true,
		bookCount: 0,
		code: "SCI_FI",
		id: 4,
		name: "Science Fiction"
	},
	{
		active: true,
		bookCount: 0,
		code: "BIOGRAPHY",
		id: 5,
		name: "Biography"
	}
];

const books = [
	{
		active: true,
		author: "Ashok",
		availableCopies: 3,
		coverImageUrl: "https://media.istockphoto.com/id/537331536/photo/programming-code-abstract-technology-background-of-software-deve.jpg?s=1024x1024&w=is&k=20&c=BUB6a2pu1aqFRoRVD8gdck_m9eZ_ae4sWyvTs6axwNE=",
		createdAt: "2025-10-26T09:15:12.114201",
		description: "A comprehensive guide to building scalable microservices using Spring Cloud and Docker.",
		genreCode: "PROGRAMMING",
		genreId: 10,
		genreName: "PROGRAMMING",
		id: 10,
		isbn: "978-1-4028-9463-3",
		language: "English",
		pages: 410,
		price: 599,
		publicationDate: "2024-08-15",
		publisher: "Mr Studies Helper",
		title: "Microservices with Spring Cloud",
		totalCopies: 5
	},
	{
		active: true,
		author: "Priya Nair",
		availableCopies: 2,
		coverImageUrl: "https://media.istockphoto.com/id/1389287506/photo/react-inscription-against-laptop-and-code-background.jpg?s=1024x1024&w=is&k=20&c=E8im8d3k0ng5M8eXChH6YKd8aaT81yaRHFHrnCFCUfw=",
		createdAt: "2025-10-27T14:22:45.882104",
		description: "Learn modern React patterns, hooks, and performance optimization techniques.",
		genreCode: "WEB_DEV",
		genreId: 12,
		genreName: "WEB DEVELOPMENT",
		id: 11,
		isbn: "978-1-4028-9464-0",
		language: "English",
		pages: 285,
		price: 450,
		publicationDate: "2024-09-10",
		publisher: "TechPress India",
		title: "Modern React Architecture",
		totalCopies: 4
	},
	{
		active: true,
		author: "Vikram Sharma",
		availableCopies: 1,
		coverImageUrl: "https://media.istockphoto.com/id/1162706973/photo/data-structures-concept-with-random-parts-of-program-code-data-structures-with-programming.jpg?s=1024x1024&w=is&k=20&c=3-Ym0s_BxFbNuiVfu9rx2gkih04OECSwglKwa5p7wRQ=",
		createdAt: "2025-11-01T08:40:19.330912",
		description: "Master core data structures and algorithms with practical Java implementations.",
		genreCode: "COMPUTER_SCIENCE",
		genreId: 15,
		genreName: "COMPUTER SCIENCE",
		id: 12,
		isbn: "978-1-4028-9465-7",
		language: "English",
		pages: 520,
		price: 650,
		publicationDate: "2024-06-20",
		publisher: "CodeCraft Publications",
		title: "Data Structures and Algorithms in Java",
		totalCopies: 3
	},
	{
		active: true,
		author: "Ananya Iyer",
		availableCopies: 4,
		coverImageUrl: "https://media.istockphoto.com/id/1673063844/vector/sql-dtabase-flat-design.jpg?s=1024x1024&w=is&k=20&c=i--89940C8xbdOCxB2B96Ey7Ei7C07s-mN7A918ZXNg=",
		createdAt: "2025-11-05T11:10:05.512390",
		description: "Deep dive into indexing, query planning, and high-availability database architecture.",
		genreCode: "DATABASES",
		genreId: 18,
		genreName: "DATABASES",
		id: 13,
		isbn: "978-1-4028-9466-4",
		language: "English",
		pages: 360,
		price: 525,
		publicationDate: "2024-10-05",
		publisher: "DataSphere Press",
		title: "PostgreSQL Internals & Optimization",
		totalCopies: 6
	},
	{
		active: true,
		author: "Rohan Deshmukh",
		availableCopies: 2,
		coverImageUrl: "https://media.istockphoto.com/id/1493300343/vector/kubernetes-development-environment-infographic-icon-set.jpg?s=1024x1024&w=is&k=20&c=KS0EH-AMFCW-PTu0tPTmJOM2S0aJmRBrpON-n-FZFsc=",
		createdAt: "2025-11-12T17:45:30.908123",
		description: "Practical strategies for deploying, securing, and monitoring containerized workloads at scale.",
		genreCode: "DEVOPS",
		genreId: 20,
		genreName: "DEVOPS & CLOUD",
		id: 14,
		isbn: "978-1-4028-9467-1",
		language: "English",
		pages: 445,
		price: 699,
		publicationDate: "2024-11-18",
		publisher: "CloudNative Books",
		title: "Kubernetes in Production",
		totalCopies: 4
	}
];

const BookPage = () => {

	const [selectedGenreId, setSelectedGenreId] = React.useState(null);
	const [availabilityFilter, setAvailabilityFilter] = React.useState("ALL");
	const [searchTerm, setSearchTerm] = React.useState("");
	const [sortBy, setSortBy] = React.useState("createdAt");
	const [sortDirection, setSortDirection] = React.useState("DESC");

	// Genre Filter
	const handleGenreChange = (genreId) => {
		setSelectedGenreId(
			genreId === "" || genreId == null ? null : Number(genreId)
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

	// Filter and Sort Books
	const filteredBooks = books
		.filter((book) => {
			const matchesGenre =
				selectedGenreId === null ||
				book.genreId === selectedGenreId;

			const matchesAvailability =
				availabilityFilter === "ALL" ||
				(availabilityFilter === "AVAILABLE" &&
					book.availableCopies > 0) ||
				(availabilityFilter === "CHECKED_OUT" &&
					book.availableCopies === 0);

			const search = searchTerm.toLowerCase();

			const matchesSearch =
				book.title.toLowerCase().includes(search) ||
				book.author.toLowerCase().includes(search) ||
				book.genreName.toLowerCase().includes(search);

			return matchesGenre && matchesAvailability && matchesSearch;
		})
		.sort((a, b) => {
			const first = a[sortBy];
			const second = b[sortBy];

			const comparison =
				typeof first === "string"
					? first.localeCompare(second)
					: first - second;

			return sortDirection === "ASC"
				? comparison
				: -comparison;
		});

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
						<Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>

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
										<MenuItem value="ALL">All Books</MenuItem>
										<MenuItem value="AVAILABLE">Available Only</MenuItem>
										<MenuItem value="CHECKED_OUT">Checked Out</MenuItem>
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
								onChange={(e) => setSearchTerm(e.target.value)}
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
									<MenuItem value="title-asc">Title (A-Z)</MenuItem>
									<MenuItem value="title-desc">Title (Z-A)</MenuItem>
									<MenuItem value="author-asc">Author (A-Z)</MenuItem>
									<MenuItem value="author-desc">Author (Z-A)</MenuItem>
									<MenuItem value="createdAt-asc">Oldest First</MenuItem>
									<MenuItem value="createdAt-desc">Newest First</MenuItem>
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
							Showing {filteredBooks.length} books
						</Typography>

						{/* Books Grid */}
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

						{/* Empty State */}
						{filteredBooks.length === 0 && (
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

								<Typography sx={{ color: "text.secondary", mt: 1 }}>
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
