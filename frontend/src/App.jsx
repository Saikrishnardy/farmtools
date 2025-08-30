import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ListTool from "./pages/ListTool";
import BrowseTools from "./pages/BrowseTools";

function App() {
const [tools, setTools] = useState([]);

  // ✅ Load tools from localStorage when app starts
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
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/browse" element={<BrowseTools tools={tools} />} />
        <Route path="/list-tool" element={<ListTool setTools={setTools} />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
      <Footer />
    </Router>
  );
}

export default App;
