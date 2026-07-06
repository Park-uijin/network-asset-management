import { Navigate, Route, BrowserRouter, Routes } from "react-router-dom";
import { getToken } from "./lib/api";
import { Layout } from "./components/Layout";
import { LoginPage } from "./features/auth/LoginPage";
import { DashboardPage } from "./features/dashboard/DashboardPage";
import { DevicesPage } from "./features/devices/DevicesPage";
import { IpamPage } from "./features/ipam/IpamPage";
import { RackPage } from "./features/racks/RackPage";
import { CablesPage } from "./features/cables/CablesPage";
import { FirmwarePage } from "./features/firmware/FirmwarePage";
import { InterfacesPage } from "./features/interfaces/InterfacesPage";
import { TopologyPage } from "./features/topology/TopologyPage";
import { ConfigHistoryPage } from "./features/configs/ConfigHistoryPage";

function RequireAuth({ children }: { children: React.ReactNode }) {
  if (!getToken()) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          element={
            <RequireAuth>
              <Layout />
            </RequireAuth>
          }
        >
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/devices" element={<DevicesPage />} />
          <Route path="/devices/:deviceId/configs" element={<ConfigHistoryPage />} />
          <Route path="/ipam" element={<IpamPage />} />
          <Route path="/racks" element={<RackPage />} />
          <Route path="/cables" element={<CablesPage />} />
          <Route path="/firmware" element={<FirmwarePage />} />
          <Route path="/interfaces" element={<InterfacesPage />} />
          <Route path="/topology" element={<TopologyPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
