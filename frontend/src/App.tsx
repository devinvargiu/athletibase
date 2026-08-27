import { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import { useWindowWidth } from "./hooks/useWindowWidth";
import Sidebar from "./components/layout/Sidebar";
import Topbar from "./components/layout/Topbar";
import ImpersonationBanner from "./components/layout/ImpersonationBanner";
import { useAuth } from "./contexts/AuthContext";
import { useAppDispatch } from "./store/hooks";
import { fetchPreferencesRequest } from "./store/slices/preferencesSlice";

export default function App() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const { user } = useAuth();
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (user) dispatch(fetchPreferencesRequest());
  }, [user, dispatch]);

  const screenWidth = useWindowWidth();
  const isMobile = screenWidth < 768;

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
      <Sidebar mobileOpen={mobileNavOpen} onMobileClose={() => setMobileNavOpen(false)} />
      <Box sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <ImpersonationBanner />
        <Topbar onMobileMenuClick={() => setMobileNavOpen(true)} showMobileMenuButton={isMobile} />
        <Box
          component="main"
          sx={{
            p: { xs: 2, sm: 3, md: 4 },
            flex: 1,
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Container maxWidth="xl" disableGutters sx={{ flex: 1, display: "flex", flexDirection: "column" }}>
            <Outlet />
          </Container>
        </Box>
      </Box>
    </Box>
  );
}

