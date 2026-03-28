import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import OSSAMATV from './pages/OSSAMATV';
import Player from './pages/Player';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<OSSAMATV />} />
        <Route path="/player" element={<Player />} />
      </Routes>
    </Router>
  );
}
