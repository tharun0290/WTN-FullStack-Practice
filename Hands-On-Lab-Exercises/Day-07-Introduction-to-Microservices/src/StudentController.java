package campus;

import io.swagger.v3.oas.annotations.*;
import io.swagger.v3.oas.annotations.responses.*;
import jakarta.persistence.*;
import jakarta.validation.*;
import jakarta.validation.constraints.*;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/students")
@RequiredArgsConstructor
@io.swagger.v3.oas.annotations.security.SecurityRequirement(name = "bearer")
public class StudentController {

  final StudentService service;
  final StudentRepository repo;

  @GetMapping
  @Operation(summary = "Search student names and filter by department")
  List<Student> list(
    @RequestParam(required = false) String department,
    @RequestParam(defaultValue = "") String q,
    @RequestParam(defaultValue = "0") @Min(0) int page,
    @RequestParam(defaultValue = "100") @Min(1) @Max(500) int size,
    @io.swagger.v3.oas.annotations.Parameter(
      description = "studentName or marks"
    ) @RequestParam(defaultValue = "studentName") String sort
  ) {
    return repo.search(
      department,
      q,
      PageRequest.of(
        page,
        size,
        Sort.by(sort.equals("marks") ? "marks" : "studentName", "studentId")
      )
    );
  }

  @GetMapping("/{id}")
  @Operation(summary = "Read a profile")
  @ApiResponse(responseCode = "404", description = "Unknown student")
  @ApiResponse(responseCode = "200", useReturnTypeSchema = true)
  Student get(@PathVariable long id) {
    return service.get(id);
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  @Operation(summary = "Register a student")
  @ApiResponse(responseCode = "201", useReturnTypeSchema = true)
  @ApiResponse(responseCode = "409", description = "Duplicate record")
  @ApiResponse(responseCode = "400", description = "Invalid fields")
  Student create(@Valid @RequestBody Student s) {
    return service.save(null, s);
  }

  @PutMapping("/{id}")
  @Operation(summary = "Replace a profile")
  Student update(@PathVariable long id, @Valid @RequestBody Student s) {
    return service.save(id, s);
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  @Operation(summary = "Delete a student")
  void delete(@PathVariable long id) {
    service.delete(id);
  }
}
