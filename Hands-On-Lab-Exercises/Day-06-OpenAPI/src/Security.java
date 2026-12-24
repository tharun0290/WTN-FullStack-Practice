package campus;

import com.nimbusds.jose.jwk.source.ImmutableSecret;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.security.*;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.context.annotation.*;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@SecurityScheme(
  name = "bearer",
  type = SecuritySchemeType.HTTP,
  scheme = "bearer"
)
class Security {

  @Bean
  SecretKeySpec key(
    @org.springframework.beans.factory.annotation.Value(
      "${JWT_SECRET}"
    ) String secret
  ) {
    if (secret.length() < 32) throw new IllegalArgumentException(
      "Use a random JWT_SECRET of at least 32 characters"
    );
    return new SecretKeySpec(
      secret.getBytes(java.nio.charset.StandardCharsets.UTF_8),
      "HmacSHA256"
    );
  }

  @Bean
  JwtDecoder decoder(SecretKeySpec key) {
    return NimbusJwtDecoder.withSecretKey(key).build();
  }

  @Bean
  JwtEncoder encoder(SecretKeySpec key) {
    return new NimbusJwtEncoder(new ImmutableSecret<>(key));
  }

  @Bean
  SecurityFilterChain chain(HttpSecurity http) throws Exception {
    return http
      .csrf(c -> c.disable())
      .sessionManagement(s ->
        s.sessionCreationPolicy(
          org.springframework.security.config.http.SessionCreationPolicy.STATELESS
        )
      )
      .authorizeHttpRequests(a ->
        a
          .requestMatchers(
            "/auth/login", "/auth/signup",
            "/swagger-ui/**",
            "/swagger-ui.html",
            "/v3/api-docs/**",
            "/error"
          )
          .permitAll()
          .requestMatchers(HttpMethod.GET, "/courses", "/courses/**").authenticated()
          .requestMatchers(HttpMethod.GET, "/**")
          .hasAnyAuthority("SCOPE_STUDENT","SCOPE_ADMIN","SCOPE_FACULTY")
          .requestMatchers(HttpMethod.DELETE, "/**")
          .hasAuthority("SCOPE_ADMIN")
          .anyRequest()
          .hasAnyAuthority("SCOPE_ADMIN", "SCOPE_FACULTY")
      )
      .oauth2ResourceServer(o -> o.jwt(j -> {}))
      .build();
  }
}
