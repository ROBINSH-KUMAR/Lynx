
import { Routes, Route, Navigate } from "react-router-dom";

import Home from "./components/Home";
import Login from "./components/pages/Login";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/chat" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/chat" element={<Home />} />
      <Route path="*" element={<Navigate to="/chat" replace />} />
    </Routes>
  );
}

export default App;
