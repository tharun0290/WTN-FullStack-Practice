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

public interface StudentRepository extends JpaRepository<Student, Long> {
  List<Student> findByDepartment(String department);
  List<Student> findByStudentName(String name);
  List<Student> findByMarksGreaterThan(int marks);
  Optional<Student> findByEmail(String email);

  @org.springframework.data.jpa.repository.Query(
    "select s from Student s where (:dept is null or s.department=:dept) and lower(s.studentName) like lower(concat('%',:q,'%'))"
  )
  List<Student> search(String dept, String q, Pageable page);
}
