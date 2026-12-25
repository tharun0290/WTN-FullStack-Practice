package tiffin;

import static tiffin.Rules.*;

import jakarta.persistence.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.Pbkdf2PasswordEncoder;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@Profile({ "demo", "auth" })
@RequiredArgsConstructor
class AuthService {

  final Accounts accounts;
  final JwtEncoder encoder;
  final Pbkdf2PasswordEncoder passwords =
    Pbkdf2PasswordEncoder.defaultsForSpringSecurity_v5_8();

  record Signup(
    @NotBlank @Size(max = 80) String name,
    @Email @NotBlank @Size(max = 150) String email,
    @NotBlank @Size(min = 10, max = 128) String password,
    @Pattern(regexp = "CUSTOMER|OWNER") @NotNull String kind
  ) {}

  record Login(
    @Email @NotBlank String email,
    @NotBlank @Size(max = 128) String password
  ) {}

  @PostMapping("/signup")
  @ResponseStatus(org.springframework.http.HttpStatus.CREATED)
  Map<String, Object> signup(@Valid @RequestBody Signup input) {
    return session(
      create(input.name(), input.email(), input.password(), input.kind())
    );
  }

  Account create(String name, String email, String password, String kind) {
    Account a = new Account();
    a.email = email.toLowerCase(Locale.ROOT);
    a.name = name.trim();
    a.kind = kind;
    a.hash = passwords.encode(password);
    return accounts.save(a);
  }

  @PostMapping("/login")
  Map<String, Object> login(@Valid @RequestBody Login input) {
    var found = accounts.findByEmail(input.email().toLowerCase(Locale.ROOT));
    if (
      found.isEmpty() || !passwords.matches(input.password(), found.get().hash)
    ) throw new org.springframework.web.server.ResponseStatusException(
      org.springframework.http.HttpStatus.UNAUTHORIZED
    );
    return session(found.get());
  }

  Map<String, Object> session(Account a) {
    var now = Instant.now();
    var claims = JwtClaimsSet.builder()
      .subject(a.id.toString())
      .issuedAt(now)
      .expiresAt(now.plusSeconds(3600))
      .claim("scope", a.kind)
      .build();
    var h = JwsHeader.with(
      org.springframework.security.oauth2.jose.jws.MacAlgorithm.HS256
    ).build();
    return Map.of(
      "user",
      a,
      "token",
      encoder.encode(JwtEncoderParameters.from(h, claims)).getTokenValue()
    );
  }
}

@RestController
@Profile({ "demo", "user" })
@RequestMapping("/api/users")
@RequiredArgsConstructor
class UserService {

  final Accounts accounts;

  record ProfileEdit(
    @NotBlank @Size(max = 80) String name,
    @Size(max = 200) String address
  ) {}

  @GetMapping("/me")
  Account me(Authentication a) {
    return get(accounts.findById(uid(a)));
  }

  @PutMapping("/me")
  Account edit(Authentication a, @Valid @RequestBody ProfileEdit input) {
    var u = me(a);
    u.name = input.name();
    u.address = input.address();
    return accounts.save(u);
  }
}
