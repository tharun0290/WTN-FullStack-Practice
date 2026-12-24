package campus;

import io.swagger.v3.oas.annotations.*;
import io.swagger.v3.oas.annotations.responses.*;
import jakarta.persistence.*;
import jakarta.validation.*;
import jakarta.validation.constraints.*;
import java.time.*;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.http.*;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
class Login {

  final JwtEncoder encoder;
  final AccountRepository accounts;
  private final org.springframework.security.crypto.password.PasswordEncoder passwords =
    org.springframework.security.crypto.password.Pbkdf2PasswordEncoder.defaultsForSpringSecurity_v5_8();

  record Signup(
    @NotBlank @Size(max=80) String name,
    @NotBlank @Email @Pattern(regexp=".+@.+[.].+") @Size(max=200) String email,
    @NotBlank @Size(min=10,max=128) String password
  ) {}

  @PostMapping("/auth/signup")
  @ResponseStatus(HttpStatus.CREATED)
  Map<String,String> signup(@Valid @RequestBody Signup input){
    Account account=new Account();
    account.email=input.email().strip().toLowerCase(Locale.ROOT);
    account.fullName=input.name().strip();
    account.passwordHash=passwords.encode(input.password());
    try{ accounts.saveAndFlush(account); }
    catch(org.springframework.dao.DataIntegrityViolationException duplicate){
      throw new org.springframework.web.server.ResponseStatusException(HttpStatus.CONFLICT);
    }
    return session(account.email,"MEMBER",account.fullName);
  }


  record Credentials(@NotBlank String username, @NotBlank String password) {}

  @PostMapping("/auth/login")
  Map<String, String> login(@Valid @RequestBody Credentials input) {
    String username=input.username().strip().toLowerCase(Locale.ROOT);
    if(username.contains("@")){
      Account account=accounts.findByEmail(username).orElseThrow(()->new org.springframework.web.server.ResponseStatusException(HttpStatus.UNAUTHORIZED));
      if(!passwords.matches(input.password(),account.passwordHash))
        throw new org.springframework.web.server.ResponseStatusException(HttpStatus.UNAUTHORIZED);
      return session(username,"MEMBER",account.fullName);
    }
    String role=username.toUpperCase(Locale.ROOT);
    if (
      !Set.of("ADMIN", "FACULTY", "STUDENT").contains(role) ||
      !input.password().equals(System.getenv(role + "_PASSWORD"))
    ) throw new org.springframework.web.server.ResponseStatusException(
      HttpStatus.UNAUTHORIZED
    );
    return session(username,role,username);
  }

  private Map<String,String> session(String username,String role,String name){
    Instant now = Instant.now();
    var claims = JwtClaimsSet.builder()
      .subject(username)
      .issuedAt(now)
      .expiresAt(now.plusSeconds(1800))
      .claim("scope", role)
      .build();
    var header = JwsHeader.with(
      org.springframework.security.oauth2.jose.jws.MacAlgorithm.HS256
    ).build();
    return Map.of(
      "name", name, "username", username, "token",
      encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue(),
      "role",
      role
    );
  }
}
