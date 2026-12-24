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
@RequiredArgsConstructor
class Enrollment {

  final Departments departments;
  final RecordsCourse courses;
  final StudentService students;

  @GetMapping("/departments")
  List<String> names() {
    return departments
      .findAll()
      .stream()
      .map(d -> d.name)
      .toList();
  }

  @Transactional
  @PutMapping("/students/{id}/courses/{course}")
  Student enroll(@PathVariable long id, @PathVariable long course) {
    var s = students.get(id);
    s.courses.add(
      courses
        .findById(course)
        .orElseThrow(() ->
          new org.springframework.web.server.ResponseStatusException(
            HttpStatus.NOT_FOUND
          )
        )
    );
    return s;
  }
}
