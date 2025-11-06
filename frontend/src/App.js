import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import RoomList from './pages/RoomList';
import RoomDetail from './pages/RoomDetail';
import AddRoom from './pages/AddRoom';
import EditRoom from './pages/EditRoom';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import Profile from './pages/Profile';
import Messenger from './pages/Messenger';

function App() {
  return (
    <Router>
      <div className="App">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/rooms" element={<RoomList />} />
          <Route path="/rooms/:id" element={<RoomDetail />} />
          <Route path="/add-room" element={<AddRoom />} />
          <Route path="/rooms/:id/edit" element={<EditRoom />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/profile/:userId" element={<Profile />} />
          <Route path="/messenger" element={<Messenger />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;

