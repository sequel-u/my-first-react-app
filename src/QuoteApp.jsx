import { useState } from "react";

function App() {
  // 1. State Whiteboard (starts with a welcome message)
  const [quote, setQuote] = useState("Click the button to fetch JSON wisdom!");
  const [author, setAuthor]= useState("");
  // 2. Normal async function (EXACT same as Lesson 35!)
  async function getWisdom() {
    setQuote("Loading from server..."); // Show loading message on the whiteboard!
    setAuthor("")
    try {
      const response = await fetch("https://dummyjson.com/quotes/random");
      const data = await response.json(); // Unpack the JSON box!

      // Put data.quote onto the whiteboard -> React automatically updates <p>!
      setQuote(data.quote);
      setAuthor(data.author);
    } catch (error) {
      setQuote("Error: Could not fetch quote.");
    }
  }

  // 3. Return JSX (displays whatever is currently inside {quote})
  return (
    <div style={{ padding: "30px", fontFamily: "Arial" }}>
      <h1>React + JSON Practice</h1>
      <p>{quote}</p>
      <p>{author}</p>
      <button onClick={getWisdom}>Get Quote</button>
    </div>
  );
}

export default App;