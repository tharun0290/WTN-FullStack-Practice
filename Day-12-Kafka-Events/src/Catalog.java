package campus;

import io.github.resilience4j.circuitbreaker.*;
import io.swagger.v3.oas.annotations.*;
import io.swagger.v3.oas.annotations.responses.*;
import jakarta.persistence.*;
import jakarta.validation.*;
import jakarta.validation.constraints.*;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@FeignClient("course-service")
interface CatalogClient {
  @GetMapping("/courses")
  List<Course> courses(@RequestHeader("Authorization") String auth);
}

@RestController
@RequiredArgsConstructor
class Catalog {

  final CatalogClient client;
  final CircuitBreakerRegistry breakers;

  @GetMapping("/students/catalog")
  public Map<String, Object> catalog(
    @RequestHeader("Authorization") String auth
  ) {
    CircuitBreaker breaker = breakers.circuitBreaker("catalog");
    try {
      var data = breaker.executeSupplier(() -> client.courses(auth));
      return Map.of("state", breaker.getState(), "courses", data);
    } catch (RuntimeException e) {
      return fallback(breaker);
    }
  }

  Map<String, Object> fallback(CircuitBreaker breaker) {
    return Map.of(
      "state",
      breaker.getState(),
      "message",
      "Course service unavailable",
      "courses",
      List.of()
    );
  }
}

@org.springframework.stereotype.Component
@RequiredArgsConstructor
@org.springframework.boot.autoconfigure.condition.ConditionalOnProperty(
  name = "events.enabled",
  matchIfMissing = true
)
class Producer {

  final org.springframework.kafka.core.KafkaTemplate<String, String> kafka;

  @org.springframework.context.annotation.Bean
  org.apache.kafka.clients.admin.NewTopic registrations() {
    return new org.apache.kafka.clients.admin.NewTopic(
      "student-events",
      1,
      (short) 1
    );
  }

  @org.springframework.transaction.event.TransactionalEventListener
  public void registered(Registration event) {
    kafka.send(
      "student-events",
      event.id().toString(),
      "Student registered #" + event.id()
    );
  }
}
