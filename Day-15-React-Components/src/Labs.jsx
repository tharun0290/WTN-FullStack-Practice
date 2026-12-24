import React, { useState, useRef, useEffect } from "react";
const samples = [
  "Aarav Shah",
  "Diya Rao",
  "Kabir Singh",
  "Maya Das",
  "Vikram Patel",
].map((studentName, i) => ({
  studentId: i + 1,
  studentName,
  department: ["Computer Science", "Design", "Business"][i % 3],
  marks: 92 - i * 4,
  email: "sample" + i + "@example.org",
  rollNumber: "ST00" + (i + 1),
  gender: "Undisclosed",
}));
function Welcome({ student }) {
  return (
    <p>
      {student.studentName} · {student.department}
    </p>
  );
}
function StudentCard({ student: s }) {
  return (
    <article>
      <small>STUDENT / {s.rollNumber || s.studentId}</small>
      <h3>{s.studentName}</h3>
      <p>{s.department}</p>
      <b>{s.marks} / 100</b>
    </article>
  );
}
function withLogger(Component) {
  return function Logged(props) {
    useEffect(() => {
      console.info(Component.name, "rendered");
    });
    return <Component {...props} />;
  };
}
const Students = withLogger(function StudentList({ rows }) {
  return (
    <div className="cards">
      {rows.map((s) => (
        <StudentCard key={s.studentId} student={s} />
      ))}
    </div>
  );
});
const Courses = withLogger(function CourseList({ rows }) {
  return <p>{rows.map((c) => c.name).join(" · ")}</p>;
});
class Lifecycle extends React.Component {
  componentDidMount() {
    console.log("mounted");
  }
  componentDidUpdate() {
    console.log("updated");
  }
  componentWillUnmount() {
    console.log("removed");
  }
  render() {
    return <b>{this.props.count}</b>;
  }
}
function Counter({ render }) {
  const [n, set] = useState(0);
  useEffect(() => {
    console.info("count", n);
    return () => console.info("cleanup");
  }, [n]);
  return <div className="actions"><button onClick={() => set(n + 1)}>Completed sessions · {render(n)}</button><button className="secondary" onClick={()=>set(0)}>Reset</button></div>;
}
function Labs() {
  const ref = useRef(),
    [result, set] = useState("");
  return (
    <>
      <h2>Study sessions</h2>
      <p>Count each focused study period during this visit.</p>
      <Counter render={(count) => <Lifecycle count={count} />} />
      <hr/>
      <h2>Grade calculator</h2>
      <p>Enter scores out of 100. Each assessment has equal weight.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const values = ref.current.value.split(",").map(Number),
            sum = values.reduce((a, b) => a + b),
            avg = sum / values.length;
          set(
            values.some((n) => n < 0 || n > 100)
              ? "Use 0–100"
              : "Total " +
                  sum +
                  " · Average " +
                  avg.toFixed(2) +
                  " · " +
                  (avg >= 40 ? "Pass" : "Fail"),
          );
        }}
      >
        <label>
          Marks separated by commas
          <input required pattern="[0-9]+(, *[0-9]+)*" ref={ref} />
        </label>
        <button>Calculate</button>
        <p>{result}</p>
      </form>
    </>
  );
}
export { Labs, Students, Courses, samples };
