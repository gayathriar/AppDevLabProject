import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { Loader } from "./components/Feedback.jsx";
import { useAuth } from "./hooks/useAuth.js";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import BrowseListings from "./pages/BrowseListings.jsx";
import ListingDetail from "./pages/ListingDetail.jsx";
import ListingForm from "./pages/ListingForm.jsx";
import DonorDashboard from "./pages/DonorDashboard.jsx";
import RecipientDashboard from "./pages/RecipientDashboard.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";

const HOME = { ADMIN: "/admin", DONOR: "/donor", RECIPIENT: "/listings" };

// "/" sends each role to its own landing page.
function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <Loader />;
  return <Navigate to={user ? HOME[user.role] : "/login"} replace />;
}

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container py-4">
        <Routes>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/listings" element={<ProtectedRoute><BrowseListings /></ProtectedRoute>} />
          <Route path="/listings/:id" element={<ProtectedRoute><ListingDetail /></ProtectedRoute>} />

          <Route path="/donor" element={<ProtectedRoute role="DONOR"><DonorDashboard /></ProtectedRoute>} />
          <Route path="/donor/new" element={<ProtectedRoute role="DONOR"><ListingForm key="new" /></ProtectedRoute>} />
          <Route path="/donor/edit/:id" element={<ProtectedRoute role="DONOR"><ListingForm key="edit" /></ProtectedRoute>} />

          <Route path="/recipient" element={<ProtectedRoute role="RECIPIENT"><RecipientDashboard /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute role="ADMIN"><AdminDashboard /></ProtectedRoute>} />

          <Route path="*" element={<h3>404: page not found</h3>} />
        </Routes>
      </main>
    </>
  );
}
