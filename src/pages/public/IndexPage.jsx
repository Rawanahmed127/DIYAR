import { Navigate } from "react-router-dom";
import { homeFor, useAuth } from "../../context/AuthContext";
import LandingPage from "./LandingPage";
import HomePage from "./HomePage";

// "/" : الزائر يشوف اللاندينج، والمشتري الهوم، والمالك الهوم بتاعه، والأدمن بس بيروح للداشبورد
export default function IndexPage() {
  const { user } = useAuth();
  if (user?.role === "admin") return <Navigate to={homeFor(user.role)} replace />;
  return user ? <HomePage /> : <LandingPage />;
}
