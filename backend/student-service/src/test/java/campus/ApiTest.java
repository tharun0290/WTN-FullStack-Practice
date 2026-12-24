package campus;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;

@org.springframework.boot.test.context.SpringBootTest(
  properties = "JWT_SECRET=only-for-testing-123456789012345678901"
)
@org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc
@org.springframework.test.context.ActiveProfiles("local")
class ApiTest {

  @org.springframework.beans.factory.annotation.Autowired
  MockMvc api;

  @Test
  void crud() throws Exception {
    var admin = jwt().authorities(
      new org.springframework.security.core.authority.SimpleGrantedAuthority(
        "SCOPE_ADMIN"
      )
    );
    String body = """
    {"studentName":"Ana","email":"ana@example.org","department":"CS","marks":90}
    """;
    api.perform(get("/students")).andExpect(status().isUnauthorized());
    api
      .perform(post("/students").with(jwt()))
      .andExpect(status().isForbidden());
    api
      .perform(
        post("/students")
          .with(admin)
          .contentType("application/json")
          .content(body.replace("90", "110"))
      )
      .andExpect(status().isBadRequest());
    api
      .perform(
        post("/students")
          .with(admin)
          .contentType("application/json")
          .content(body)
      )
      .andExpect(status().isCreated());
    api
      .perform(
        post("/students")
          .with(admin)
          .contentType("application/json")
          .content(body)
      )
      .andExpect(status().isConflict());
    api
      .perform(get("/students").with(admin))
      .andExpect(jsonPath("$[0].studentName").value("Ana"));
    api
      .perform(
        put("/students/1")
          .with(admin)
          .contentType("application/json")
          .content(body.replace("90", "80"))
      )
      .andExpect(jsonPath("$.marks").value(80));
    api
      .perform(delete("/students/1").with(admin))
      .andExpect(status().isNoContent());
    api
      .perform(get("/students/1").with(admin))
      .andExpect(status().isNotFound());
  }
}
