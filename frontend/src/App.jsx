import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import { auth } from "./firebase";
import { onAuthStateChanged } from "firebase/auth";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ListTool from "./pages/ListTool";
import BrowseTools from "./pages/BrowseTools";
import EquipmentDetails from "./pages/EquipmentDetails";
import Wishlist from "./pages/Wishlist";
import { WishlistProvider } from "./context/WishlistContext";

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  return (
    <Router>
      <WishlistProvider>
        <Navbar user={user} />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/browse" element={<BrowseTools />} />
          <Route path="/equipment/:id" element={<EquipmentDetails />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/list-tool" element={<ListTool />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Routes>
        <Footer />
      </WishlistProvider>
    </Router>
  );
}

export default App;
