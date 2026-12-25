package tiffin;

import static tiffin.Rules.*;

import jakarta.persistence.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@org.springframework.boot.autoconfigure.SpringBootApplication
@io.swagger.v3.oas.annotations.OpenAPIDefinition(
  security = @io.swagger.v3.oas.annotations.security.SecurityRequirement(
    name = "bearer"
  )
)
public class Application {

  public static void main(String[] args) {
    org.springframework.boot.SpringApplication.run(Application.class, args);
  }
}

class Rules {

  static long uid(Authentication a) {
    return Long.parseLong(a.getName());
  }

  static boolean role(Authentication a, String name) {
    return a
      .getAuthorities()
      .stream()
      .anyMatch(v -> v.getAuthority().equals("SCOPE_" + name));
  }

  static void require(boolean ok, String message) {
    if (!ok) throw new IllegalArgumentException(message);
  }

  static void allow(boolean ok) {
    if (
      !ok
    ) throw new org.springframework.security.access.AccessDeniedException(
      "Forbidden"
    );
  }

  static <T> T get(Optional<T> found) {
    return found.orElseThrow(NoSuchElementException::new);
  }

  static final String CUSTOMER = "hasAuthority('SCOPE_CUSTOMER')",
    OWNER = "hasAuthority('SCOPE_OWNER')",
    RIDER = "hasAuthority('SCOPE_RIDER')";
}

@RestControllerAdvice
class Errors {

  @ExceptionHandler(IllegalArgumentException.class)
  @ResponseStatus(org.springframework.http.HttpStatus.BAD_REQUEST)
  Map<String, String> invalid(IllegalArgumentException e) {
    return Map.of("message", e.getMessage());
  }

  @ExceptionHandler(
    org.springframework.web.bind.MethodArgumentNotValidException.class
  )
  @ResponseStatus(org.springframework.http.HttpStatus.BAD_REQUEST)
  Map<String, String> validation(
    org.springframework.web.bind.MethodArgumentNotValidException e
  ) {
    var f = e.getBindingResult().getFieldError();
    return Map.of("message", f.getField() + " " + f.getDefaultMessage());
  }

  @ExceptionHandler(NoSuchElementException.class)
  @ResponseStatus(org.springframework.http.HttpStatus.NOT_FOUND)
  Map<String, String> missing() {
    return Map.of("message", "Record not found");
  }

  @ExceptionHandler({
    org.springframework.dao.DataIntegrityViolationException.class,
    org.springframework.dao.OptimisticLockingFailureException.class,
  })
  @ResponseStatus(org.springframework.http.HttpStatus.CONFLICT)
  Map<String, String> conflict() {
    return Map.of(
      "message",
      "Duplicate account or concurrent update. Refresh and retry."
    );
  }
}
