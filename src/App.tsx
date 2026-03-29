import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";

import { Toaster as Sonner } from "@/components/ui/sonner";
import { DesignSystemProvider, type ThemeName } from "@/design-system";
import CookApp from "@/features/cook/CookApp";

import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => {
  const [theme, setTheme] = useState<ThemeName>("rainforest");

  return (
    <QueryClientProvider client={queryClient}>
      <DesignSystemProvider theme={theme} onThemeChange={setTheme}>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<CookApp />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          <Sonner />
        </BrowserRouter>
      </DesignSystemProvider>
    </QueryClientProvider>
  );
};

export default App;
