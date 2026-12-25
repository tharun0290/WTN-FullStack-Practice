package tiffin;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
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

class MenuTest {

  @org.junit.jupiter.api.Test
  void foreignOwnerDenied() {
    var repo = mock(Restaurants.class);
    var menu = mock(Menu.class);
    var auth = mock(Authentication.class);
    when(auth.getName()).thenReturn("5");
    var r = new Restaurant();
    r.ownerId = 4;
    when(repo.findById(1L)).thenReturn(Optional.of(r));
    assertThrows(
      org.springframework.security.access.AccessDeniedException.class,
      () -> new MenuService(repo, menu).mine(auth, 1)
    );
    verifyNoInteractions(menu);
  }

  @org.junit.jupiter.api.Test
  void cannotDeliverUnclaimedOrder() {
    var orders = mock(Orders.class);
    var p = new Purchase();
    p.stage = "READY";
    when(orders.findById(7L)).thenReturn(Optional.of(p));
    var a = mock(Authentication.class);
    when(a.getName()).thenReturn("1");
    assertThrows(
      org.springframework.security.access.AccessDeniedException.class,
      () -> new DeliveryService(orders, null, null).deliver(a, 7)
    );
  }
}
