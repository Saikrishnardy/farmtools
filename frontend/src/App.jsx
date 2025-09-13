import React, { useState, useEffect } from "react";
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
 import MyTools from "./pages/MyTools";

function App() {
  const [tools, setTools] = useState([]);
  const [user, setUser] = useState(null);

  // 🔹 Track logged in user
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // ✅ Load tools from localStorage
  useEffect(() => {
    const stored = localStorage.getItem("tools");
    if (stored) {
      setTools(JSON.parse(stored));
    }
  }, []);

  // ✅ Save tools whenever tools state changes
  useEffect(() => {
    if (tools.length > 0) {
      localStorage.setItem("tools", JSON.stringify(tools));
    }
  }, [tools]);

  return (
    <Router>
      <Navbar user={user} />
  

<Routes>
  <Route path="/" element={<Home />} />
  <Route path="/browse" element={<BrowseTools tools={tools} />} />
  <Route path="/list-tool" element={<ListTool setTools={setTools} />} />
  <Route path="/my-tools" element={<MyTools />} />
  <Route path="/login" element={<Login />} />
  <Route path="/register" element={<Register />} />
</Routes>

      <Footer />
    </Router>
  );
}

export default App;
