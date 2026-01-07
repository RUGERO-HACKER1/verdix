import { Routes, Route } from "react-router-dom";
import Layout from "./Layout/layout";
import Dashboard from "./components/dashboard";
import Farmer from "./components/farmer";
import FarmerDetails from "./components/FarmerDetails";
import ActiveCrops from "../pages/ActiveCrops"
import AIAssistant from "./components/ai-assistant";
import Notifications from "./components/Notification";
import Setting from "./components/settings";
import AdminManagement from "./components/admin-management";
import Messages from "./components/messages";

const DashboardRoutes = () => {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/farmers" element={<Farmer />} />
        <Route path="/farmers/:id" element={<FarmerDetails />} />
        <Route path="/crops" element={<ActiveCrops />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/ai-assistant" element={<AIAssistant />} />
        <Route path="/admin-management" element={<AdminManagement />} />
        <Route path="/settings" element={<Setting />} />
        <Route path="/notifications" element={<Notifications />} />
      </Route>
    </Routes>
  );
};

export default DashboardRoutes;