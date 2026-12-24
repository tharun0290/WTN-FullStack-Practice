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

@Service
@RequiredArgsConstructor
@Transactional
public class StudentService {

  final StudentRepository repo;
  final Departments departments;
  final org.springframework.context.ApplicationEventPublisher events;

  Student get(long id) {
    return repo.findById(id).orElseThrow(StudentNotFoundException::new);
  }

  Student save(Long id, Student s) {
    if (
      s.marks == null || s.marks < 0 || s.marks > 100
    ) throw new InvalidMarksException();
    s.email = s.email.trim().toLowerCase(Locale.ROOT);
    if (
      repo
        .findByEmail(s.email)
        .filter(x -> !Objects.equals(id, x.studentId))
        .isPresent()
    ) throw new DuplicateStudentException();
    if (id != null) s.courses = get(id).courses;
    s.studentId = id;
    if (s.address != null) s.address.id = null;
    s.unit = departments.findById(s.department).orElseGet(() -> {
      Department d = new Department();
      d.name = s.department;
      return departments.save(d);
    });
    Student saved = repo.save(s);
    if (id == null) events.publishEvent(new Registration(saved.studentId));
    return saved;
  }

  void delete(long id) {
    get(id);
    repo.deleteById(id);
  }
}

record Registration(Long id) {}

class StudentNotFoundException extends RuntimeException {}

class DuplicateStudentException extends RuntimeException {}

class InvalidMarksException extends RuntimeException {}

@RestControllerAdvice
class Errors {

  @ExceptionHandler(StudentNotFoundException.class)
  @ResponseStatus(HttpStatus.NOT_FOUND)
  String missing() {
    return "Student not found";
  }

  @ExceptionHandler({
    DuplicateStudentException.class,
    org.springframework.dao.DataIntegrityViolationException.class,
  })
  @ResponseStatus(HttpStatus.CONFLICT)
  String duplicate() {
    return "Email or roll number already used";
  }

  @ExceptionHandler(InvalidMarksException.class)
  @ResponseStatus(HttpStatus.BAD_REQUEST)
  String marks() {
    return "Marks must be 0 to 100";
  }

  @ExceptionHandler(
    org.springframework.web.bind.MethodArgumentNotValidException.class
  )
  @ResponseStatus(HttpStatus.BAD_REQUEST)
  String invalid(
    org.springframework.web.bind.MethodArgumentNotValidException e
  ) {
    var field = e.getBindingResult().getFieldError();
    return field.getField() + " " + field.getDefaultMessage();
  }
}
