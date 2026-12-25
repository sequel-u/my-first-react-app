import { useState } from "react";

function CourseCard(props) {
  // ZONE 1: State at the top
  const [likes, setLikes] = useState(0);

  // ZONE 2: Functions in the middle (ABOVE return!)
  function handleLike() {
    setLikes(likes + 1);
  }

  // ZONE 3: Return JSX at the bottom (with the button INSIDE this div!)
  return (
    <div style={{ border: "1px solid gray", padding: "15px", margin: "10px", borderRadius: "8px" }}>
      <h3>{props.title}</h3>
      <p>Tuition: {props.price}</p>
      <p>Duration: {props.duration}</p>
      <button onClick={handleLike}>❤️ Like ({likes})</button>
    </div>
  );
}

function FooterBanner(props) {
  return (
    <footer>
      <p>© {props.year} TechNova Academy. Built with React.</p>
    </footer>
  );
}

function App() {
  // ZONE 1: State at the top
  const [students, setStudents] = useState(0);

  // ZONE 2: Functions in the middle (ABOVE return!)
  function handleEnroll() {
    setStudents(students + 1);
  }

  function handleReset() {
    setStudents(0);
  }

  // ZONE 3: Return JSX at the bottom
  return (
    <div>
      <h1>TechNova Academy (React Version)</h1>

      <h2>Interested Students: {students}</h2>
      <button onClick={handleEnroll}>I'm Interested! (+1)</button>
      <button onClick={handleReset}>Reset</button>

      <CourseCard title="Web development Bootcamp" price="KES 45,000" duration="2 Months" />
      <CourseCard title="Data science & AI" price="KES 40,000" duration="2 Months" />
      <CourseCard title="Data science and statistics" price="KES 50,000" duration="2 Months" />
      <FooterBanner year="2026" />
    </div>
  );
}

export default App;