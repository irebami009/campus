import React from 'react'
import { Toaster } from "react-hot-toast";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import LoginUser from './Pages/LoginUser'
import RegisterUser from './Pages/RegisterUser'
import StdDashboard from './Pages/StdDashboard'
import AdDashboard from './Pages/AdDashboard'
import CafDashboard from './Pages/CafDashboard'
import Food from './Pages/Food';
import Incoming from './Pages/Incoming';
import MyOrders from './Pages/MyOrders';
import Progress from './Pages/Progress';
import Complete from './Pages/Complete';
import Issue from './Pages/Issue';
import StudentComplaints from './Pages/StudentComplaints';
import Complaints from './Pages/Complaints';
import Approve from './Pages/Approve';
import MyReports from './Pages/MyReports';
import Profile from './Pages/Profile';
import Users from './Pages/Users';
import AdminReports from './Pages/AdminReports';
import CafeteriaAnnouncements from './Pages/CafeteriaAnnouncements';

const App = () => {
  return (
    <div>
     <Toaster position="top-right" />

      <Routes>
        {/* Default route → Register page */}
        <Route path="/" element={<RegisterUser />} />

      {/* Auth routes */}
      <Route path="/register" element={<RegisterUser />} />
      <Route path="/login" element={<LoginUser />} />

      <Route path="/student-dashboard" element={<StdDashboard />} />
      <Route path="/admin-dashboard" element={<AdDashboard />} />
      <Route path="/cafeteria-dashboard" element={<CafDashboard />} />
      <Route path="/order-food" element={<Food />} />
      <Route path="/incoming-orders" element={<Incoming />} />
      <Route path="/my-orders" element={<MyOrders/>} />
      <Route path="/orders-progress" element={<Progress />} />
      <Route path="/completed-orders" element={<Complete />} />
      <Route path="/report-issue" element={<Issue />} />
      <Route path="/student-complaints" element={<StudentComplaints />} />
      <Route path="/food-complaints" element={<Complaints />} />
      <Route path="/approve-complaints" element={<Approve />} />
      <Route path="/my-reports" element={<MyReports />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/users" element={<Users />} />
      <Route path="/admin-reports" element={<AdminReports />} />
      <Route path="/cafeteria-announcements" element={<CafeteriaAnnouncements />} />
        

      

    </Routes>
    </div>
  )
}

export default App