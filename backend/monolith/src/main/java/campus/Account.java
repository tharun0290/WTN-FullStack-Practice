package campus;
import jakarta.persistence.*;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

@Entity
@Table(name="portal_accounts")
class Account {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
 @Column(nullable=false,unique=true,length=200) String email;
 @Column(nullable=false) String fullName;
 @Column(nullable=false) String passwordHash;
}
interface AccountRepository extends JpaRepository<Account,Long>{
 Optional<Account> findByEmail(String email);
}
