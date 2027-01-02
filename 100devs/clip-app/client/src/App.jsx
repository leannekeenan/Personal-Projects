import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Clock from './pages/Clock.jsx';
<Route path="/hours" element={<Hours />} />


export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
        <Route path="/clock" element={<Clock />} />
        <Route path="/hours" element={<Hours />} />
      </Routes>
    </BrowserRouter>
  );
}