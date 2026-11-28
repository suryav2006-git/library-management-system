
import { RadioButtonChecked } from "@mui/icons-material";

import {
    Box,
    Button,
    FormControl,
    FormControlLabel,
    Radio,
    RadioGroup,
    Typography
} from "@mui/material";

const GenreFilter = ({
    genres,
    selectedGenreId,
    onGenreSelect
}) => {

    return (
        <Box
            sx={{
                bgcolor: "background.paper",
                borderRadius: 3,
                boxShadow: 2,
                p: 2,
                border: "1px solid",
                borderColor: "divider",
                color: "text.primary"
            }}
        >

            {/* Header */}
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    mb: 2,
                    pb: 1.5,
                    borderBottom: "1px solid",
                    borderColor: "divider"
                }}
            >
                <Typography
                    variant="h6"
                    sx={{
                        fontWeight: 700,
                        color: "text.primary"
                    }}
                >
                    Genres
                </Typography>

                {selectedGenreId != null && (
                    <Button
                        size="small"
                        onClick={() => onGenreSelect(null)}
                        sx={{
                            textTransform: "none",
                            color: "primary.main",
                            fontWeight: 600
                        }}
                    >
                        Clear
                    </Button>
                )}
            </Box>

            {/* All Genre Option */}
            <Box
                onClick={() => onGenreSelect(null)}
                sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    py: 1,
                    px: 1.5,
                    mb: 1,
                    borderRadius: 2,
                    cursor: "pointer",
                    transition: "all 0.2s",
                    bgcolor:
                        selectedGenreId == null
                            ? "action.selected"
                            : "transparent",
                    color:
                        selectedGenreId == null
                            ? "primary.main"
                            : "text.primary",
                    fontWeight:
                        selectedGenreId == null ? 600 : 400,
                    "&:hover": {
                        bgcolor: "action.hover"
                    }
                }}
            >
                <RadioButtonChecked
                    sx={{
                        fontSize: 18,
                        color:
                            selectedGenreId == null
                                ? "primary.main"
                                : "text.secondary"
                    }}
                />

                <Typography variant="body2">
                    All Genres
                </Typography>
            </Box>

            {/* Genre List */}
            <Box
                sx={{
                    maxHeight: 384,
                    overflowY: "auto",
                    pl: 1
                }}
            >
                <FormControl fullWidth>
                    <RadioGroup
                        name="genre-filter"
                        value={selectedGenreId == null ? "" : String(selectedGenreId)}
                        onChange={(event) =>
                            onGenreSelect(event.target.value)
                        }
                        sx={{
                            "& .MuiFormControlLabel-label": {
                                color: "text.primary",
                                fontSize: "0.875rem"
                            },
                            "& .MuiRadio-root": {
                                color: "text.secondary"
                            },
                            "& .Mui-checked": {
                                color: "primary.main"
                            }
                        }}
                    >
                        {genres.map((genre) => (
                            <FormControlLabel
                                key={genre.id}
                                value={String(genre.id)}
                                control={<Radio size="small" />}
                                label={genre.name}
                            />
                        ))}
                    </RadioGroup>
                </FormControl>
            </Box>

        </Box>
    );
};

export default GenreFilter;
