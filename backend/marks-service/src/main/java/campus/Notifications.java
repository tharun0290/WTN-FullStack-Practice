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
class Notifications {

  final Deque<String> messages = new ArrayDeque<>();

  @org.springframework.kafka.annotation.KafkaListener(topics = "student-events")
  public synchronized void receive(String message) {
    System.out.println(message);
    messages.addFirst(message);
    if (messages.size() > 50) messages.removeLast();
  }

  @GetMapping("/marks/notifications")
  synchronized List<String> list() {
    return List.copyOf(messages);
  }
}
