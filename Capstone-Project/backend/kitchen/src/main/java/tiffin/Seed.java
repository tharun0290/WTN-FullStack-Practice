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

@Configuration
@Profile({ "demo", "auth" })
class Seed {

  @Bean
  org.springframework.boot.CommandLineRunner examples(
    AuthService auth,
    Restaurants stores,
    Menu menu,
    Accounts accounts,
    @org.springframework.beans.factory.annotation.Value(
      "${SAMPLE_PASSWORD:}"
    ) String password
  ) {
    return args -> {
      if (password.isBlank() || accounts.count() != 0) return;
      for (String role : List.of("CUSTOMER", "RIDER", "ADMIN"))
        auth.create(
          role.equals("RIDER") ? "Asha Rao" : role.toLowerCase(),
          role.toLowerCase() + "@tibista.test",
          password,
          role
        );
      var owner = auth.create("Arjun", "owner@tibista.test", password, "OWNER");
      var names = List.of(
        "Dum House",
        "Firedough",
        "Chilli Lane",
        "Bengaluru Tiffins"
      );
      var cuisines = List.of("Indian", "Italian", "Asian", "South Indian");
      var shops = new ArrayList<Restaurant>();
      for (int i = 0; i < 4; i++) {
        var r = new Restaurant();
        r.ownerId = owner.id;
        r.name = names.get(i);
        r.cuisine = cuisines.get(i);
        shops.add(stores.save(r));
      }
      String[] dishes = {
        "Hyderabadi chicken biryani",
        "Basil margherita",
        "Hakka noodles",
        "Paneer butter masala",
        "Crispy chicken burger",
        "Vegetable momos",
        "Masala dosa",
        "Brownie sundae",
        "Mango lassi",
        "Punjabi samosas",
        "Paneer tikka",
        "Idli & sambar",
        "Onion pakoras",
        "Chicken 65",
        "Vegetable dum biryani",
        "Medu vada",
        "Gulab jamun",
        "Mint lime soda",
      };
      int[] ids = { 0, 1, 2, 0, 1, 2, 3, 1, 0, 0, 0, 3, 3, 0, 0, 3, 0, 2 };
      int[] prices = {
        289, 329, 199, 245, 229, 169, 139, 159, 99, 89, 219, 109, 89, 239, 229,
        99, 109, 79,
      };
      for (int i = 0; i < dishes.length; i++) {
        var d = new Dish();
        d.restaurantId = shops.get(ids[i]).id;
        d.name = dishes[i];
        d.veg = i != 0 && i != 4 && i != 13;
        d.price = prices[i];
        d.photo = i;
        menu.save(d);
      }
    };
  }
}
