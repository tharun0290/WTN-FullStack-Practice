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

@MappedSuperclass
class Row {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  public Long id;

  @Version
  @com.fasterxml.jackson.annotation.JsonIgnore
  public long revision;
}

@Entity
@Table(name = "accounts")
class Account extends Row {

  @Column(unique = true)
  public String email;

  @com.fasterxml.jackson.annotation.JsonIgnore
  public String hash;

  public String name, kind, address;
}

@Entity
class Restaurant extends Row {

  public long ownerId;
  public String name, cuisine;
  public boolean active = true;
}

@Entity
class Dish extends Row {

  public long restaurantId;
  public String name;
  public int price, photo;
  public boolean veg,
    available = true;
}

@Entity
@Table(name = "purchases")
class Purchase extends Row {

  public long customerId, ownerId, restaurantId;
  public Long riderId;
  public String restaurant, address, stage, rider, paymentRef, review;
  public Integer rating;

  @Column(length = 4096)
  public String items;

  public int total;
  public long created;
}

@Entity
class Alert extends Row {

  public long recipient;
  public String message;
}

interface Accounts extends JpaRepository<Account, Long> {
  Optional<Account> findByEmail(String email);
}

interface Restaurants extends JpaRepository<Restaurant, Long> {}

interface Menu extends JpaRepository<Dish, Long> {
  List<Dish> findByRestaurantId(long id);
}

interface Orders extends JpaRepository<Purchase, Long> {
  List<Purchase> findByCustomerIdOrderByIdDesc(long id);
  List<Purchase> findByOwnerIdOrderByIdDesc(long id);
  List<Purchase> findByRiderIdOrStageOrderByIdDesc(long id, String stage);
  List<Purchase> findByRatingIsNotNullOrderByIdDesc();
}

interface Alerts extends JpaRepository<Alert, Long> {
  List<Alert> findTop30ByRecipientOrderByIdDesc(long id);
}
