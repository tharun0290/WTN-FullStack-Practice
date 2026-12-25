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
@Profile({ "demo", "restaurant" })
@RequiredArgsConstructor
@RequestMapping("/api/restaurants")
class RestaurantService {

  final Restaurants stores;

  record Input(
    @NotBlank @Size(max = 60) String name,
    @NotBlank @Size(max = 40) String cuisine
  ) {}

  @GetMapping
  List<Restaurant> list() {
    return stores
      .findAll()
      .stream()
      .filter(s -> s.active)
      .toList();
  }

  @PostMapping
  @PreAuthorize(OWNER)
  Restaurant create(Authentication a, @Valid @RequestBody Input input) {
    var s = new Restaurant();
    s.ownerId = uid(a);
    s.name = input.name();
    s.cuisine = input.cuisine();
    return stores.save(s);
  }

  Restaurant mine(Authentication a, long id) {
    var s = get(stores.findById(id));
    allow(s.ownerId == uid(a));
    return s;
  }

  @PutMapping("/{id}")
  @PreAuthorize(OWNER)
  Restaurant edit(
    Authentication a,
    @PathVariable long id,
    @Valid @RequestBody Input input
  ) {
    var s = mine(a, id);
    s.name = input.name();
    s.cuisine = input.cuisine();
    return stores.save(s);
  }

  @DeleteMapping("/{id}")
  @PreAuthorize(OWNER)
  void archive(Authentication a, @PathVariable long id) {
    var s = mine(a, id);
    s.active = false;
    stores.save(s);
  }
}

@RestController
@Profile({ "demo", "menu" })
@RequiredArgsConstructor
@RequestMapping("/api/menu")
class MenuService {

  final Restaurants stores;
  final Menu menu;

  record Input(
    @Positive long restaurantId,
    @NotBlank @Size(max = 60) String name,
    @Min(1) @Max(10000) int price,
    boolean veg,
    @Min(0) @Max(17) int photo
  ) {}

  @GetMapping
  List<Dish> list() {
    return menu
      .findAll()
      .stream()
      .filter(d -> d.available)
      .toList();
  }

  void mine(Authentication a, long id) {
    var s = get(stores.findById(id));
    allow(s.active && s.ownerId == uid(a));
  }

  Dish write(Authentication a, Dish d, Input i) {
    mine(a, i.restaurantId());
    d.restaurantId = i.restaurantId();
    d.name = i.name();
    d.price = i.price();
    d.veg = i.veg();
    d.photo = i.photo();
    return menu.save(d);
  }

  @PostMapping
  @PreAuthorize(OWNER)
  Dish create(Authentication a, @RequestBody @Valid Input i) {
    return write(a, new Dish(), i);
  }

  @PutMapping("/{id}")
  @PreAuthorize(OWNER)
  Dish edit(
    Authentication a,
    @PathVariable long id,
    @RequestBody @Valid Input i
  ) {
    var d = get(menu.findById(id));
    mine(a, d.restaurantId);
    return write(a, d, i);
  }

  @DeleteMapping("/{id}")
  @PreAuthorize(OWNER)
  void remove(Authentication a, @PathVariable long id) {
    var d = get(menu.findById(id));
    mine(a, d.restaurantId);
    menu.delete(d);
  }
}
