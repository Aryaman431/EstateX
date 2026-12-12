import { Routes, Route } from "react-router-dom";
import { CompareProvider, FavoritesProvider } from "./context/AppContext";
import { Cursor } from "./components/Cursor";
import Home from "./pages/Home";
import Discover from "./pages/Discover";
import PropertyDetail from "./pages/PropertyDetail";
import Compare from "./pages/Compare";
import Valuation from "./pages/Valuation";
import Dashboard from "./pages/Dashboard";

function App() {
  return (
    <CompareProvider>
      <FavoritesProvider>
        <div className="min-h-screen flex flex-col bg-background">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/discover" element={<Discover />} />
            <Route path="/property/:id" element={<PropertyDetail />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="/valuation" element={<Valuation />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Routes>
          <Cursor />
        </div>
      </FavoritesProvider>
    </CompareProvider>
  );
}

export default App;
