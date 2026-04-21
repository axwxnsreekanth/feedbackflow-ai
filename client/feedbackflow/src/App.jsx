import { useState } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LoginPage from './screens/login'
import './App.css'
import CustomerHome from './screens/CustomerHomePage'
import AdminDashboard from './screens/AdminHomePage'
function App() {


  return (
  <Router>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/customer" element={<CustomerHome />} />
      </Routes>
    </Router>
  )
}

export default App
