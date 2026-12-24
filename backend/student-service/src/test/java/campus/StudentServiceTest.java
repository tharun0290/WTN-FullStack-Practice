package campus;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.Optional;
import org.junit.jupiter.api.*;
import org.mockito.*;

@org.junit.jupiter.api.extension.ExtendWith(
  org.mockito.junit.jupiter.MockitoExtension.class
)
class StudentServiceTest {

  @Mock
  StudentRepository repo;

  @Mock
  Departments departments;

  @Mock
  org.springframework.context.ApplicationEventPublisher events;

  @InjectMocks
  StudentService service;

  @Test
  void creation() {
    Student s = new Student();
    s.marks = 78;
    s.email = "demo@test.org";
    s.department = "IT";
    when(departments.findById("IT")).thenReturn(Optional.of(new Department()));
    when(repo.save(s)).thenReturn(s);
    assertSame(s, service.save(null, s));
    verify(events).publishEvent(any(Registration.class));
  }

  @Test
  void retrieval() {
    Student s = new Student();
    when(repo.findById(1L)).thenReturn(Optional.of(s));
    assertSame(s, service.get(1));
  }

  @Test
  void missing() {
    assertThrows(StudentNotFoundException.class, () -> service.get(3));
  }

  @Test
  void deletion() {
    when(repo.findById(2L)).thenReturn(Optional.of(new Student()));
    service.delete(2);
    verify(repo).deleteById(2L);
  }
}
