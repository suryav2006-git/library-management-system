
package com.surya.services.impl;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.surya.exception.BookException;
import com.surya.mapper.BookMapper;
import com.surya.modal.Book;
import com.surya.payload.dto.BookDTO;
import com.surya.payload.request.BookSearchRequest;
import com.surya.payload.response.PageResponse;
import com.surya.repository.BookRepository;
import com.surya.services.BookService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class BookServiceImpl implements BookService {

    private final BookRepository bookRepository;
    private final BookMapper bookMapper;

    @Override
    public BookDTO createBook(BookDTO bookDTO) throws BookException {

        if (bookRepository.existsByIsbn(bookDTO.getIsbn())) {
            throw new BookException(
                "Book With ISBN " + bookDTO.getIsbn() + " Already Exists"
            );
        }

        Book book = bookMapper.toEntity(bookDTO);

        book.isAvailableCopiesValid();

        Book savedBook = bookRepository.save(book);

        return bookMapper.toDTO(savedBook);
    }

    @Override
    public List<BookDTO> createBooksBulk(List<BookDTO> bookDTOs)
            throws BookException {

        List<BookDTO> createdBooks = new ArrayList<>();

        for (BookDTO bookDTO : bookDTOs) {
            BookDTO book = createBook(bookDTO);
            createdBooks.add(book);
        }

        return createdBooks;
    }

    @Override
    public BookDTO getBookById(Long bookId) throws BookException {

        Book book = bookRepository.findById(bookId)
            .orElseThrow(() -> new BookException("Book Not Found"));

        return bookMapper.toDTO(book);
    }

    @Override
    public BookDTO getBookByIsbn(String isbn) throws BookException {

        Book book = bookRepository.findByIsbn(isbn)
            .orElseThrow(() -> new BookException("Book Not Found"));

        return bookMapper.toDTO(book);
    }

    @Override
    public BookDTO updateBook(Long bookId, BookDTO bookDTO)
            throws BookException {

        Book existingBook = bookRepository.findById(bookId)
            .orElseThrow(() -> new BookException("Book Not Found"));

        bookMapper.updateEntityFromDTO(bookDTO, existingBook);

        existingBook.isAvailableCopiesValid();

        Book savedBook = bookRepository.save(existingBook);

        return bookMapper.toDTO(savedBook);
    }

    @Override
    public void deleteBook(Long bookId) throws BookException {

        Book existingBook = bookRepository.findById(bookId)
            .orElseThrow(() -> new BookException("Book Not Found"));

        existingBook.setActive(false);

        bookRepository.save(existingBook);
    }

    @Override
    public void hardDeleteBook(Long bookId) throws BookException {

        Book existingBook = bookRepository.findById(bookId)
            .orElseThrow(() -> new BookException("Book Not Found"));

        bookRepository.delete(existingBook);
    }

    @Override
    public PageResponse<BookDTO> searchBooksWithFilters(
            BookSearchRequest searchRequest) {

        Pageable pageable = createPageable(
            searchRequest.getPage(),
            searchRequest.getSize(),
            searchRequest.getSortBy(),
            searchRequest.getSortDirection()
        );

        // Convert null to false safely
        boolean availableOnly =
            Boolean.TRUE.equals(searchRequest.getAvailableOnly());

        boolean checkedOutOnly =
            Boolean.TRUE.equals(searchRequest.getCheckedOutOnly());

        Page<Book> bookPage = bookRepository.searchBooksWithFilters(
            searchRequest.getSearchTerm(),
            searchRequest.getGenreId(),
            availableOnly,
            checkedOutOnly,
            pageable
        );

        return convertToPageResponse(bookPage);
    }

    @Override
    public long getTotalActiveBooks() {
        return bookRepository.countByActiveTrue();
    }

    @Override
    public long getTotalAvailableBooks() {
        return bookRepository.countAvailableBooks();
    }

    private Pageable createPageable(
            Integer page,
            Integer size,
            String sortBy,
            String sortDirection) {

        page = page == null ? 0 : Math.max(page, 0);
        size = size == null ? 20 : size;

        size = Math.min(size, 10);
        size = Math.max(size, 1);

        sortBy = (sortBy == null || sortBy.isBlank())
            ? "createdAt" : sortBy;

        sortDirection = (sortDirection == null)
            ? "DESC" : sortDirection;

        Sort sort = sortDirection.equalsIgnoreCase("ASC")
            ? Sort.by(sortBy).ascending()
            : Sort.by(sortBy).descending();

        return PageRequest.of(page, size, sort);
    }

    private PageResponse<BookDTO> convertToPageResponse(
            Page<Book> books) {

        List<BookDTO> bookDTOs = books.getContent()
            .stream()
            .map(bookMapper::toDTO)
            .collect(Collectors.toList());

        return new PageResponse<>(
            bookDTOs,
            books.getNumber(),
            books.getSize(),
            books.getTotalElements(),
            books.getTotalPages(),
            books.isLast(),
            books.isFirst(),
            books.isEmpty()
        );
    }
}
