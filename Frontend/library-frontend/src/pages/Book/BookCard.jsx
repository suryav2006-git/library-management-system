
import { Person } from "@mui/icons-material";
import { Box, Button, Typography } from "@mui/material";

const BookCard = ({ book }) => {

  const handleViewDetails = () => {
    console.log(`Viewing Details for Book : ${book.title}`);
  };

  return (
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

        {/* Action Button */}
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
          View
        </Button>

      </Box>

    </Box>
  );
};

export default BookCard;
