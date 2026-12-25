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

@RestController
@Profile({ "order", "demo" })
@RequiredArgsConstructor
@RequestMapping("/api/orders")
class OrderService {

  final Menu menu;
  final Restaurants restaurants;
  final Orders orders;
  final Events events;

  record Basket(
    @NotBlank @Size(min = 6, max = 200) String address,
    @NotEmpty
    @Size(max = 30)
    Map<@NotNull Long, @NotNull @Min(1) @Max(20) Integer> quantities
  ) {}

  @PostMapping
  @PreAuthorize(CUSTOMER)
  @Transactional
  Purchase place(Authentication a, @Valid @RequestBody Basket cart) {
    var p = new Purchase();
    p.customerId = uid(a);
    p.address = cart.address();
    p.stage = "UNPAID";
    p.created = System.currentTimeMillis();
    var lines = new ArrayList<String>();
    for (var line : cart.quantities().entrySet()) {
      var d = get(menu.findById(line.getKey()));
      require(d.available, "Dish unavailable");
      require(
        p.restaurantId == 0 || d.restaurantId == p.restaurantId,
        "Choose one restaurant per order"
      );
      p.restaurantId = d.restaurantId;
      p.total += d.price * line.getValue();
      lines.add(line.getValue() + " × " + d.name);
    }
    var r = get(restaurants.findById(p.restaurantId));
    require(r.active, "Restaurant closed");
    p.ownerId = r.ownerId;
    p.restaurant = r.name;
    p.items = String.join(", ", lines);
    return orders.save(p);
  }

  @GetMapping
  List<Purchase> list(Authentication a) {
    if (role(a, "ADMIN")) return orders.findAll(
      org.springframework.data.domain.Sort.by("id").descending()
    );
    if (role(a, "OWNER")) return orders
      .findByOwnerIdOrderByIdDesc(uid(a))
      .stream()
      .filter(p -> !p.stage.equals("UNPAID"))
      .toList();
    if (role(a, "RIDER")) return orders
      .findByRiderIdOrStageOrderByIdDesc(uid(a), "READY")
      .stream()
      .map(p -> {
        if (p.riderId == null) p.address = null;
        return p;
      })
      .toList();
    return orders.findByCustomerIdOrderByIdDesc(uid(a));
  }

  @PostMapping("/{id}/advance")
  @PreAuthorize(OWNER)
  @Transactional
  Purchase advance(Authentication a, @PathVariable long id) {
    var p = get(orders.findById(id));
    allow(p.ownerId == uid(a));
    p.stage = switch (p.stage) {
      case "PAID" -> "PREPARING";
      case "PREPARING" -> "READY";
      default -> throw new IllegalArgumentException("Order cannot advance");
    };
    events.changed(p);
    return p;
  }

  @DeleteMapping("/{id}")
  @PreAuthorize(CUSTOMER)
  @Transactional
  void cancel(Authentication a, @PathVariable long id) {
    var p = get(orders.findById(id));
    allow(p.customerId == uid(a));
    require(p.stage.equals("UNPAID"), "Only unpaid orders can be removed");
    orders.delete(p);
  }

  record Rating(
    @Min(1) @Max(5) int rating,
    @NotBlank @Size(max = 240) String review
  ) {}

  record Review(long restaurantId, int rating, String review) {}

  @PostMapping("/{id}/review")
  @PreAuthorize(CUSTOMER)
  @Transactional
  Purchase review(
    Authentication a,
    @PathVariable long id,
    @RequestBody @Valid Rating input
  ) {
    var p = get(orders.findById(id));
    allow(p.customerId == uid(a));
    require(
      p.stage.equals("DELIVERED") && p.rating == null,
      "Review requires a delivered, unrated order"
    );
    p.rating = input.rating();
    p.review = input.review();
    return p;
  }

  @GetMapping("/reviews")
  List<Review> reviews() {
    return orders
      .findByRatingIsNotNullOrderByIdDesc()
      .stream()
      .map(p -> new Review(p.restaurantId, p.rating, p.review))
      .toList();
  }
}

@RestController
@Profile({ "demo", "payment" })
@RequiredArgsConstructor
@RequestMapping("/api/payments")
class PaymentService {

  final Orders orders;
  final Events events;

  record Confirmation(@Positive int amount) {}

  @PostMapping("/{id}")
  @PreAuthorize(CUSTOMER)
  @Transactional
  Purchase pay(
    Authentication a,
    @PathVariable long id,
    @Valid @RequestBody Confirmation c
  ) {
    var p = get(orders.findById(id));
    allow(p.customerId == uid(a));
    require(c.amount() == p.total, "Order total changed");
    if (p.paymentRef != null) return p;
    require("UNPAID".equals(p.stage), "Cannot pay for this order");
    p.paymentRef = "SIM-" + UUID.randomUUID();
    p.stage = "PAID";
    events.changed(p);
    return p;
  }
}

@RestController
@Profile({ "demo", "delivery" })
@RequiredArgsConstructor
@RequestMapping("/api/delivery")
class DeliveryService {

  final Orders orders;
  final Accounts accounts;
  final Events events;

  @PostMapping("/{id}/claim")
  @PreAuthorize(RIDER)
  @Transactional
  Purchase claim(Authentication a, @PathVariable long id) {
    var p = get(orders.findById(id));
    require(
      p.stage.equals("READY") && p.riderId == null,
      "Delivery already assigned or not ready"
    );
    p.riderId = uid(a);
    p.rider = get(accounts.findById(p.riderId)).name;
    p.stage = "ASSIGNED";
    events.changed(p);
    return p;
  }

  @PostMapping("/{id}/advance")
  @PreAuthorize(RIDER)
  @Transactional
  Purchase deliver(Authentication a, @PathVariable long id) {
    var p = get(orders.findById(id));
    allow(Objects.equals(p.riderId, uid(a)));
    p.stage = switch (p.stage) {
      case "ASSIGNED" -> "ON_THE_WAY";
      case "ON_THE_WAY" -> "DELIVERED";
      default -> throw new IllegalArgumentException("Check delivery status");
    };
    events.changed(p);
    return p;
  }
}
