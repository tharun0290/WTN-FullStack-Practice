interface Profile {
  describe(): string;
}
class Person {
  constructor(public name: string) {}
}
class Student extends Person implements Profile {
  constructor(
    name: string,
    public marks: number,
  ) {
    super(name);
  }
  describe() {
    return (
      this.name + " " + this.marks + " " + (this.marks >= 40 ? "Pass" : "Fail")
    );
  }
}
function printStudents(rows: Student[]): void {
  for (const student of rows) console.log(student.describe());
}
const students: Student[] = [new Student("Ana", 85), new Student("Ravi", 38)];
printStudents(students);
