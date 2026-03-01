import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./(auth)/login";
import Signup from "./(auth)/signup";
import CheckEmail from "./(auth)/check-email";
import Reset from "./(auth)/reset";

export default function RoutesApp() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/check-email" element={<CheckEmail />} />
        <Route path="/reset" element={<Reset />} />
        <Route path="*" element={<Login />} />
      </Routes>
    </BrowserRouter>
  );
}
