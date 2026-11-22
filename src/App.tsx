import './App.css'

import { BrowserRouter, Routes, Route } from 'react-router-dom';

import SceneEditor from './Pages/SceneEditor';
import RepeatingEditor from './Pages/RepeatingEditor';
import Home from './Pages/Home';
import LoginPage from './Pages/LoginPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/scene-editor" element={<SceneEditor />} />
        <Route path="/repeating-editor" element={<RepeatingEditor />} />
        <Route path="/login-page" element={<LoginPage />}/>
      </Routes>
    </BrowserRouter>
  );
}

/*
One important detail: If you deploy this application to a server, configure it to serve index.html for unknown frontend routes. Otherwise, refreshing /repeating-editor directly might return a 404.
*/