import React, { useState, useRef, useEffect } from "react";
export const fields = {
  students: {
    studentName: "Student name",
    rollNumber: "Roll number",
    email: "Email",
    department: "Department",
    gender: "Gender",
    marks: "Marks",
  },
  courses: { name: "Course name" },
  marks: { studentId: "Student ID", courseId: "Course ID", score: "Score" },
};
export function RegistrationForm({ kind, initial, save, cancel }) {
  const [values, set] = useState(initial),
    first = useRef();
  useEffect(() => first.current.focus(), []);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save(values);
      }}
    >
      <h2>
        {initial.id || initial.studentId ? "Edit" : "New"} {kind.slice(0, -1)}
      </h2>
      {Object.entries(fields[kind]).map(([k, label], i) => {
        const numeric = ["studentId", "courseId", "marks", "score"].includes(k);
        return (
          <label key={k}>
            {label}
            <input
              required
              ref={i === 0 ? first : null}
              type={numeric ? "number" : k === "email" ? "email" : "text"}
              min={k.endsWith("Id") ? 1 : 0}
              max={["marks", "score"].includes(k) ? 100 : undefined}
              pattern={
                k === "rollNumber"
                  ? "[A-Za-z0-9]{2,16}"
                  : numeric
                    ? undefined
                    : ".*\\S.*"
              }
              value={values[k] ?? ""}
              onChange={(e) =>
                set({
                  ...values,
                  [k]:
                    numeric && e.target.value !== ""
                      ? Number(e.target.value)
                      : e.target.value,
                })
              }
            />
          </label>
        );
      })}
      <button>Save</button>{" "}
      <button type="button" onClick={cancel}>
        Cancel
      </button>
    </form>
  );
}
