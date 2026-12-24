SELECT student_id, student_name, department, marks FROM studentdb.student ORDER BY marks DESC;
SELECT department, COUNT(*) AS students, AVG(marks) AS average_marks FROM studentdb.student GROUP BY department;
SELECT * FROM coursedb.course;
SELECT m.student_id, s.student_name, c.name, m.score FROM marksdb.mark m
LEFT JOIN studentdb.student s ON s.student_id=m.student_id
LEFT JOIN coursedb.course c ON c.id=m.course_id;
