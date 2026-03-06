import { useEffect, useState } from 'react';
import './App.css'
import { Navigate, Route, Routes } from 'react-router-dom';
import RequireAuth from './middleware/RequireAuth';
import Login from './components/Login';
import Logout from './components/Logout';
import Books from './components/Books';
import { BookDetail } from './components/BookDetail';
import BookBorrow from './components/BookBorrow';
import BorrowManage from './components/BorrowManage';

function App() {

  return (
    <Routes>
      <Route path='/login' element={<Login />} />
      <Route path='/logout' element={
        <RequireAuth>
          <Logout />
        </RequireAuth>
      } />
      {/* TODO: Add your route here */}
      <Route path='/books' element={
        <RequireAuth>
          <Books />
        </RequireAuth>
      } />
      <Route path='/books/:id' element={
        <RequireAuth>
          <BookDetail />
        </RequireAuth>
      } />
      <Route path='/borrow' element={
        <RequireAuth>
          <BookBorrow />
        </RequireAuth>
      } />
      <Route path='/borrow-manage' element={
        <RequireAuth>
          <BorrowManage />
        </RequireAuth>
      } />
      <Route path='/' element={<Navigate to="/books" replace />} />
    </Routes>
  );
}

export default App
