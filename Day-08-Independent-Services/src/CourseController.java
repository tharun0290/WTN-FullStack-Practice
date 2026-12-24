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

interface RecordsCourse extends JpaRepository<Course, Long> {}

@Service
@RequiredArgsConstructor
class CourseService {

  final RecordsCourse repo;

  Course get(long id) {
    return repo
      .findById(id)
      .orElseThrow(() ->
        new org.springframework.web.server.ResponseStatusException(
          HttpStatus.NOT_FOUND
        )
      );
  }

  Course save(Long id, Course value) {
    if (id != null) get(id);
    value.id = id;
    return repo.save(value);
  }

  void remove(long id) {
    repo.delete(get(id));
  }
}

@RestController
@RequestMapping("/courses")
@RequiredArgsConstructor
@io.swagger.v3.oas.annotations.security.SecurityRequirement(name = "bearer")
class CourseController {

  final CourseService service;

  @GetMapping
  List<Course> list() {
    return service.repo.findAll();
  }

  @GetMapping("/{id}")
  Course get(@PathVariable long id) {
    return service.get(id);
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  Course create(@Valid @RequestBody Course value) {
    return service.save(null, value);
  }

  @PutMapping("/{id}")
  Course edit(@PathVariable long id, @Valid @RequestBody Course value) {
    return service.save(id, value);
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  void remove(@PathVariable long id) {
    service.remove(id);
  }
}
