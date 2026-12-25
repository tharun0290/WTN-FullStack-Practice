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
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.web.bind.annotation.*;

record Change(long customer, long orderId, String stage) {}

@Service
@RequiredArgsConstructor
@lombok.extern.slf4j.Slf4j
class Events {

  final org.springframework.context.ApplicationEventPublisher publisher;

  void changed(Purchase p) {
    publisher.publishEvent(new Change(p.customerId, p.id, p.stage));
  }

  @TransactionalEventListener
  public void audit(Change e) {
    log.info("Order {} status {}", e.orderId(), e.stage());
  }
}

@Service
@Profile({ "order", "payment", "delivery" })
@RequiredArgsConstructor
class Producer {

  final org.springframework.kafka.core.KafkaTemplate<String, String> kafka;

  @Bean
  org.apache.kafka.clients.admin.NewTopic topic() {
    return new org.apache.kafka.clients.admin.NewTopic(
      "order-events",
      1,
      (short) 1
    );
  }

  @TransactionalEventListener
  public void send(Change e) {
    kafka.send(
      "order-events",
      "" + e.orderId(),
      e.customer() + ":" + e.orderId() + ":" + e.stage()
    );
  }
}

@Service
@Profile("notification")
@RequiredArgsConstructor
class Consumer {

  final NotificationService notifications;

  @org.springframework.kafka.annotation.KafkaListener(topics = "order-events")
  public void onMessage(String message) {
    String[] s = message.split(":");
    notifications.record(
      new Change(Long.parseLong(s[0]), Long.parseLong(s[1]), s[2])
    );
  }
}

@RestController
@Profile({ "demo", "notification" })
@RequiredArgsConstructor
class NotificationService {

  final Alerts alerts;

  @TransactionalEventListener
  @Transactional(
    propagation = org.springframework.transaction.annotation.Propagation.REQUIRES_NEW
  )
  public void record(Change e) {
    var alert = new Alert();
    alert.recipient = e.customer();
    alert.message =
      "Order #" +
      e.orderId() +
      " · " +
      e.stage().replace('_', ' ').toLowerCase(Locale.ROOT);
    alerts.save(alert);
  }

  @GetMapping("/api/notifications")
  List<Alert> inbox(Authentication a) {
    return alerts.findTop30ByRecipientOrderByIdDesc(uid(a));
  }
}
