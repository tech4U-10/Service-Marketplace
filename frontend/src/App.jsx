import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Home from "./pages/Home";
import CreateService from "./pages/CreateService";

function App() {
  return (
    <BrowserRouter>
      <nav className="p-4 bg-gray-100 flex gap-4">
        <Link to="/" className="font-semibold">
          Home
        </Link>
        <Link to="/create" className="font-semibold">
          Create Service
        </Link>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/create" element={<CreateService />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
