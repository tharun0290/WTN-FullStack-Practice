package campus;

import io.swagger.v3.oas.annotations.*;
import io.swagger.v3.oas.annotations.responses.*;
import jakarta.persistence.*;
import jakarta.validation.*;
import jakarta.validation.constraints.*;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@Entity
public class Student {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  public Long studentId;

  @NotBlank
  public String studentName;

  @NotBlank
  @Email
  @Column(unique = true)
  public String email;

  @NotBlank
  public String department;

  @Column(unique = true)
  public String rollNumber;

  public String gender;

  @NotNull
  @Min(0)
  @Max(100)
  public Integer marks;

  @OneToOne(cascade = CascadeType.ALL, orphanRemoval = true)
  public Address address;

  @ManyToOne
  @com.fasterxml.jackson.annotation.JsonIgnore
  Department unit;

  @ManyToMany(fetch = FetchType.EAGER)
  @com.fasterxml.jackson.annotation.JsonProperty(
    access = com.fasterxml.jackson.annotation.JsonProperty.Access.READ_ONLY
  )
  public Set<Course> courses = new HashSet<>();
}

@Entity
class Address {

  @Id
  @GeneratedValue
  public Long id;

  public String city;
  public String street;
}

@Entity
class Department {

  @Id
  String name;

  @OneToMany(mappedBy = "unit")
  List<Student> students;
}

interface Departments extends JpaRepository<Department, String> {}
