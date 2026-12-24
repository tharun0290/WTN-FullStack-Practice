import {
  Component,
  Injectable,
  inject,
  Input,
  Output,
  EventEmitter,
  ViewChild,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import { bootstrapApplication } from "@angular/platform-browser";
import { provideAnimations } from "@angular/platform-browser/animations";
import { HttpClient, provideHttpClient } from "@angular/common/http";
import {
  ActivatedRoute,
  Router,
  RouterModule,
  provideRouter,
} from "@angular/router";
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  Validators as V,
} from "@angular/forms";
import { MatTableModule, MatTableDataSource } from "@angular/material/table";
import { MatPaginator, MatPaginatorModule } from "@angular/material/paginator";
import { MatSort, MatSortModule } from "@angular/material/sort";
import { MatToolbarModule } from "@angular/material/toolbar";
import { MatSidenavModule } from "@angular/material/sidenav";
import { MatDialog, MatDialogModule } from "@angular/material/dialog";
import { MatButtonModule } from "@angular/material/button";
import { MatInputModule } from "@angular/material/input";
import { MatFormFieldModule } from "@angular/material/form-field";
interface Student {
  studentId?: number;
  studentName: string;
  email: string;
  department: string;
  marks: number;
  rollNumber: string;
  gender: string;
}
@Injectable({ providedIn: "root" })
class StudentService {
  http = inject(HttpClient);
  url = "/api/students";
  token = "";
  role = "";
  get options() {
    return { headers: { Authorization: "Bearer " + this.token } };
  }
  login(username: string, password: string) {
    return this.http.post<{ token: string; role: string }>("/api/auth/login", {
      username,
      password,
    });
  }
  getStudents(page = 0) {
    return this.http.get<Student[]>(this.url + "?page=" + page, this.options);
  }
  getStudentById(id: number) {
    return this.http.get<Student>(this.url + "/" + id, this.options);
  }
  addStudent(s: Student) {
    return this.http.post<Student>(this.url, s, this.options);
  }
  updateStudent(id: number, s: Student) {
    return this.http.put<Student>(this.url + "/" + id, s, this.options);
  }
  deleteStudent(id: number) {
    return this.http.delete(this.url + "/" + id, this.options);
  }
}
@Component({
  selector: "app-header",
  imports: [MatToolbarModule, RouterModule],
  template:
    '<mat-toolbar color="primary"><a routerLink="/home">Westbridge · Academic office</a></mat-toolbar>',
})
class Header {}
@Component({
  selector: "app-footer",
  template: "<footer>Westbridge Institute of Technology</footer>",
})
class Footer {}
@Component({
  imports: [FormsModule, MatButtonModule],
  template: `<section class="auth">
    <h1>{{ signup ? "Create account" : "Welcome back" }}</h1>
    <p>
      {{
        signup
          ? "Register for course catalog access."
          : "Sign in to your academic workspace."
      }}
    </p>
    <form (ngSubmit)="login()" #f="ngForm">
      @if (signup) {
        <label
          >Full name<input name="name" required [(ngModel)]="name"
        /></label>
      }
      <label
        >{{ signup ? "Email address" : "Email or username"
        }}<input
          required
          name="user"
          [type]="signup ? 'email' : 'text'"
          [email]="signup"
          [(ngModel)]="user"
      /></label>
      <label
        >Password<input
          required
          type="password"
          name="password"
          [minlength]="signup ? 10 : 1"
          [placeholder]="signup ? 'At least 10 characters' : 'Password'"
          [(ngModel)]="password"
      /></label>
      @if (signup) {
        <label
          >Confirm password<input
            required
            type="password"
            name="confirm"
            [(ngModel)]="confirm"
        /></label>
      }
      <button mat-flat-button [disabled]="f.invalid || busy">
        {{ signup ? "Create account" : "Sign in" }}</button><span
        role="alert"
        >{{ error }}</span
      >
    </form>
    <button
      mat-button
      (click)="signup = !signup; error = ''; password = ''; confirm = ''"
    >
      {{ signup ? "Back to sign in" : "Sign up" }}
    </button>
  </section>`,
})
class Home {
  api = inject(StudentService);
  router = inject(Router);
  user = "";
  password = "";
  name = "";
  confirm = "";
  signup = false;
  busy = false;
  error = "";
  login() {
    if (this.signup && this.password !== this.confirm) {
      this.error = "Passwords must match";
      return;
    }
    this.busy = true;
    const call = this.signup
      ? this.api.http.post<{ token: string; role: string }>(
          "/api/auth/signup",
          { name: this.name, email: this.user, password: this.password },
        )
      : this.api.login(this.user, this.password);
    call.subscribe({
      next: (r) => {
        this.api.token = r.token;
        this.api.role = r.role;
        this.router.navigate([r.role === "MEMBER" ? "/courses" : "/students"]);
      },
      error: (e) => {
        this.busy = false;
        this.error =
          e.status === 409
            ? "Email already registered"
            : "Check your details and try again.";
      },
    });
  }
}
@Component({
  imports: [FormsModule],
  template: `<h1>Course catalog</h1>
    <input placeholder="Search courses" [(ngModel)]="q" />{{ message }}
    @for (course of courses; track course.id) {
      @if (course.name.toLowerCase().includes(q.toLowerCase())) {
        <div class="card">{{ course.name }}</div>
      }
    }`,
})
class Catalog {
  api = inject(StudentService);
  courses: { id: number; name: string }[] = [];
  q = "";
  message = "Loading…";
  ngOnInit() {
    this.api.http
      .get<{ id: number; name: string }[]>("/api/courses", this.api.options)
      .subscribe({
        next: (rows) => {
          this.courses = rows;
          this.message = rows.length ? "" : "No courses yet";
        },
        error: () => (this.message = "Sign in to browse courses."),
      });
  }
}
@Component({
  selector: "student-card",
  imports: [CommonModule],
  template: `<button
    class="card"
    [ngClass]="{ pass: student.marks >= 40 }"
    [ngStyle]="{ fontWeight: '600' }"
    (click)="selected.emit(student)"
  >
    {{ student.studentName | uppercase }} · {{ student.department }} ·
    {{ student.marks | number: "1.0-1" }}
  </button>`,
})
class ChildComponent {
  @Input() student!: Student;
  @Output() selected = new EventEmitter<Student>();
  ngOnChanges() {
    console.log("Input changed");
  }
  ngOnInit() {
    console.log("Card ready");
  }
  ngDoCheck() {
    console.debug("Checking");
  }
  ngAfterContentInit() {
    console.debug("Content ready");
  }
  ngAfterContentChecked() {
    console.debug("Content checked");
  }
  ngAfterViewInit() {
    console.debug("View ready");
  }
  ngAfterViewChecked() {
    console.debug("View checked");
  }
  ngOnDestroy() {
    this.selected.complete();
    console.log("Card removed");
  }
}
@Component({
  imports: [MatDialogModule, MatButtonModule],
  template:
    '<h2 mat-dialog-title>Delete this student?</h2><mat-dialog-actions><button mat-button mat-dialog-close>Cancel</button><button mat-button [mat-dialog-close]="true">Delete</button></mat-dialog-actions>',
})
class Confirm {}
@Component({
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    ChildComponent,
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatButtonModule,
    MatInputModule,
    MatFormFieldModule,
  ],
  template: `
    <h1>Students</h1>
    {{ message }}
    <mat-form-field
      ><mat-label>Department</mat-label
      ><input
        matInput
        [(ngModel)]="department"
        (ngModelChange)="filter($event)"
    /></mat-form-field>
    <table mat-table [dataSource]="data" matSort>
      @for (col of columns; track col) {
        <ng-container [matColumnDef]="col"
          ><th mat-header-cell *matHeaderCellDef mat-sort-header>
            {{ col | titlecase }}
          </th>
          <td mat-cell *matCellDef="let row">
            @if (col === "actions") {
              <a mat-button [routerLink]="['/students', row.studentId]"
                >Profile</a
              >
              @if (api.role === "ADMIN") {
                <button mat-button (click)="remove(row.studentId)">
                  Delete
                </button>
              }
            } @else {
              {{ row[col] }}
            }
          </td></ng-container
        >
      }
      <tr mat-header-row *matHeaderRowDef="columns"></tr>
      <tr mat-row *matRowDef="let row; columns: columns"></tr>
    </table>
    <mat-paginator [pageSize]="5" [pageSizeOptions]="[5, 10, 25]" />
    <h2>Quick profiles</h2>
    @for (s of data.filteredData.slice(0, 5); track s.studentId) {
      <student-card [student]="s" (selected)="open($event)" />
    }
  `,
})
class ParentComponent {
  api = inject(StudentService);
  router = inject(Router);
  dialog = inject(MatDialog);
  data = new MatTableDataSource<Student>();
  columns = ["studentId", "studentName", "department", "marks", "actions"];
  department = "";
  message = "Loading…";
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  ngAfterViewInit() {
    this.data.paginator = this.paginator;
    this.data.sort = this.sort;
  }
  ngOnInit() {
    this.data.filterPredicate = (s, q) =>
      s.department.toLowerCase().includes(q);
    this.load();
  }
  load(page = 0) {
    this.api.getStudents(page).subscribe({
      next: (rows) => {
        this.data.data = page ? [...this.data.data, ...rows] : rows;
        if (rows.length === 100) this.load(page + 1);
        else this.message = "";
      },
      error: () => (this.message = "Unable to load. Please sign in."),
    });
  }
  filter(q: string) {
    this.data.filter = q.trim().toLowerCase();
    this.paginator.firstPage();
  }
  open(s: Student) {
    this.router.navigate(["/students", s.studentId]);
  }
  remove(id: number) {
    this.dialog
      .open(Confirm)
      .afterClosed()
      .subscribe((ok) => {
        if (ok)
          this.api.deleteStudent(id).subscribe({
            next: () => this.load(),
            error: () => (this.message = "Delete failed"),
          });
      });
  }
}
@Component({
  imports: [
    ChildComponent,
    ReactiveFormsModule,
    CommonModule,
    FormsModule,
    MatButtonModule,
  ],
  template: `
    <h1>{{ id ? "Student profile" : "Register student" }}</h1>
    <p>{{ message }}</p>
    @if (id) {
      <p>
        {{ form.value.email | lowercase }} · {{ today | date }} · Registration
        fee {{ 0 | currency: "INR" }}
      </p>
    }
    @switch (api.role) {
      @case ("STUDENT") {
        <p>Read only</p>
      }
      @default {
        @if (!id) {
          <button mat-button (click)="classic = !classic">
            Switch form type
          </button>
        }
        @if (classic) {
          <form #f="ngForm" (ngSubmit)="save(model)">
            @for (k of keys; track k) {
              <label
                >{{ k
                }}<input
                  required
                  [name]="k"
                  [(ngModel)]="model[k]"
                  [type]="k === 'marks' ? 'number' : 'text'"
                  [email]="k === 'email'"
                  [pattern]="k === 'rollNumber' ? '[A-Za-z0-9]{2,16}' : '.+'"
                  [minlength]="k === 'studentName' ? 2 : 1"
                  min="0"
                  max="100"
              /></label>
            }
            <p *ngIf="f.invalid">
              Complete all fields with valid email, roll and marks (0–100).
            </p>
            <button mat-flat-button [disabled]="f.invalid">Save</button>
          </form>
        } @else {
          <form [formGroup]="form" (ngSubmit)="save(form.getRawValue())">
            <label *ngFor="let k of keys"
              >{{ k
              }}<input
                [formControlName]="k"
                [type]="k === 'marks' ? 'number' : 'text'"
              />
              @if (form.get(k)?.invalid && form.get(k)?.touched) {
                <small
                  >Invalid {{ k }}. Check required fields, email, alphanumeric
                  roll and marks 0–100.</small
                >
              }
            </label>
            <button mat-flat-button [disabled]="form.invalid || !ready">
              Save
            </button>
          </form>
        }
      }
    }
    @if (id && ready) {
      <student-card [student]="form.getRawValue()" />
    }
  `,
})
class StudentComponent {
  api = inject(StudentService);
  router = inject(Router);
  id = Number(inject(ActivatedRoute).snapshot.paramMap.get("id"));
  classic = false;
  message = "";
  today = new Date();
  ready = !this.id;
  form = inject(FormBuilder).nonNullable.group({
    studentName: ["", [V.required, V.minLength(2)]],
    email: ["", [V.required, V.email]],
    department: ["", V.required],
    gender: ["", V.required],
    rollNumber: ["", [V.required, V.pattern("[A-Za-z0-9]{2,16}")]],
    marks: [0, [V.required, V.min(0), V.max(100)]],
  });
  model: any = this.form.getRawValue();
  keys = Object.keys(this.model);
  ngOnInit() {
    if (this.id) {
      this.message = "Loading…";
      this.api.getStudentById(this.id).subscribe({
        next: (s) => {
          this.form.patchValue(s);
          this.ready = true;
          this.message = "";
        },
        error: () => (this.message = "Student unavailable"),
      });
    }
  }
  save(s: Student) {
    (this.id
      ? this.api.updateStudent(this.id, s)
      : this.api.addStudent(s)
    ).subscribe({
      next: () => this.router.navigate(["/students"]),
      error: () =>
        (this.message =
          "Save failed. Check credentials, email and roll number."),
    });
  }
}
@Component({
  selector: "campus-root",
  imports: [Header, Footer, MatSidenavModule, RouterModule],
  template: `<app-header /><mat-sidenav-container
      ><mat-sidenav mode="side" [opened]="!!api.token">
        @if (api.role !== "MEMBER") {
          <a routerLink="/students">Students</a>
          @if (api.role !== "STUDENT") {
            <a routerLink="/add-student">Register</a>
          }
        }
        <a routerLink="/courses">Courses</a>
        <a routerLink="/home" (click)="api.token = ''; api.role = ''"
          >Sign out</a
        > </mat-sidenav
      ><mat-sidenav-content><router-outlet /><app-footer /></mat-sidenav-content
    ></mat-sidenav-container>`,
})
class App {
  api = inject(StudentService);
}
bootstrapApplication(App, {
  providers: [
    provideAnimations(),
    provideHttpClient(),
    provideRouter([
      { path: "home", component: Home },
      { path: "courses", component: Catalog },
      { path: "students", component: ParentComponent },
      { path: "students/:id", component: StudentComponent },
      { path: "add-student", component: StudentComponent },
      { path: "**", redirectTo: "home" },
    ]),
  ],
});
