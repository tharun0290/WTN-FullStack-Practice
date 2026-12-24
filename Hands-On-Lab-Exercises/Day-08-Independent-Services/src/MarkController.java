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

interface RecordsMark extends JpaRepository<Mark, Long> {}

@Service
@RequiredArgsConstructor
class MarkService {

  final RecordsMark repo;

  Mark get(long id) {
    return repo
      .findById(id)
      .orElseThrow(() ->
        new org.springframework.web.server.ResponseStatusException(
          HttpStatus.NOT_FOUND
        )
      );
  }

  Mark save(Long id, Mark value) {
    if (id != null) get(id);
    value.id = id;
    return repo.save(value);
  }

  void remove(long id) {
    repo.delete(get(id));
  }
}

@RestController
@RequestMapping("/marks")
@RequiredArgsConstructor
@io.swagger.v3.oas.annotations.security.SecurityRequirement(name = "bearer")
class MarkController {

  final MarkService service;

  @GetMapping
  List<Mark> list() {
    return service.repo.findAll();
  }

  @GetMapping("/{id}")
  Mark get(@PathVariable long id) {
    return service.get(id);
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  Mark create(@Valid @RequestBody Mark value) {
    return service.save(null, value);
  }

  @PutMapping("/{id}")
  Mark edit(@PathVariable long id, @Valid @RequestBody Mark value) {
    return service.save(id, value);
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  void remove(@PathVariable long id) {
    service.remove(id);
  }
}
