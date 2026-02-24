import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Home from './components/Home/Home'
import Registro from './components/Registro/Registro'
import Admin from './components/Admin/Admin'
import Admin1 from './components/Admin1/Admin1'
import Admin2 from './components/Admin2/Admin2'
import './styles/globals.css'
import './App.css'

function App() {

  return (
    <>
 <Routes>
 <Route path="/" element={<Home />} />
 <Route path="/registro" element={<Registro />} />
 <Route path="/adminpedro" element={<Admin />} />
 <Route path="/solicitudes" element={<Admin1 />} />
 <Route path="/rechazados" element={<Admin2 />} />





  </Routes>


    </>
  )
}

export default App
