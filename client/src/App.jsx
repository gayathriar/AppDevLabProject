import { Routes, Route } from "react-router-dom";
import { useAuth } from "./hooks/useAuth.js";
import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import BrowseListings from "./pages/BrowseListings.jsx";
import ListingDetail from "./pages/ListingDetail.jsx";
import ListingForm from "./pages/ListingForm.jsx";
import DonorDashboard from "./pages/DonorDashboard.jsx";
import RecipientDashboard from "./pages/RecipientDashboard.jsx";




function Home() {
  const { user } = useAuth();
  return <h3>{user ? `Hello user.name({user.role})` : "Not logged in"}</h3>;
}

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container py-4">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/admin" element={<ProtectedRoute role="ADMIN"><h3>Admin page</h3></ProtectedRoute>} />
          <Route path="/listings" element={<ProtectedRoute><BrowseListings /></ProtectedRoute>} />
          <Route path="/listings/:id" element={<ProtectedRoute><ListingDetail /></ProtectedRoute>} />
          <Route path="/donor" element={<ProtectedRoute role="DONOR"><DonorDashboard /></ProtectedRoute>} />
          <Route path="/donor/new" element={<ProtectedRoute role="DONOR"><ListingForm key="new" /></ProtectedRoute>} />
          <Route path="/donor/edit/:id" element={<ProtectedRoute role="DONOR"><ListingForm key="edit" /></ProtectedRoute>} />
          <Route path="/recipient" element={<ProtectedRoute role="RECIPIENT"><RecipientDashboard /></ProtectedRoute>} />

        </Routes>
      </main>
    </>
  );
}

