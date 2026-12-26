import { Routes, Route } from "react-router-dom";
import { useAuth } from "./hooks/useAuth.js";
import Login from "./pages/Login.jsx";

function Home() {
  const { user } = useAuth();
  return <h3>{user ? `Hello user.name({user.role})` : "Not logged in"}</h3>;
}

export default function App() {
  return (
    <div className="container py-4">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
      </Routes>
    </div>
  );
}

