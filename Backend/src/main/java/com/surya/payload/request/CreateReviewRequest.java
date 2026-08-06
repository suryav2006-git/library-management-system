package com.surya.payload.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class CreateReviewRequest {

    @NotNull(message = "Book ID is Mandatory")
    private Long bookId;

    @NotNull(message = "Rating is Mandatory")
    @Min(value = 1, message = "Rating Must be Atleat 1")
    private Integer rating;

    @NotBlank(message = "Review Text is Mandatory")
    @Size(min = 20, max = 2000, message = "Review Must be Between 20 and 2000 Characters")
    private String reviewText;

    @Size(max = 200, message = "Review Title must not Exceed 200 Characters")
    private String title;

}
