import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import Tasks from "@/pages/Tasks";
import Redeem from "@/pages/Redeem";
import Rank from "@/pages/Rank";
import Challenge from "@/pages/Challenge";
import Wheel from "@/pages/Wheel";
import BottomNav from "@/components/BottomNav";
import NotificationToast from "@/components/NotificationToast";
import FloatingPoints from "@/components/FloatingPoints";

export default function App() {
  return (
    <Router>
      <div className="max-w-md mx-auto min-h-screen bg-gray-50 relative">
        <NotificationToast />
        <FloatingPoints />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/redeem" element={<Redeem />} />
          <Route path="/rank" element={<Rank />} />
          <Route path="/challenge" element={<Challenge />} />
          <Route path="/wheel" element={<Wheel />} />
        </Routes>
        <BottomNav />
      </div>
    </Router>
  );
}
