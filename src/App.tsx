import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { GameProvider } from './context/GameContext';
import WelcomeScreen from './screens/WelcomeScreen';
import CaseSelectScreen from './screens/CaseSelectScreen';
import InvestigationScreen from './screens/InvestigationScreen';
import ProfileScreen from './screens/ProfileScreen';
import CityMapScreen from './screens/CityMapScreen';
import AcademyScreen from './screens/AcademyScreen';
import './styles/index.css';

export default function App() {
  return (
    <GameProvider>
      <BrowserRouter>
        <div className="noise-overlay" />
        <Routes>
          <Route path="/" element={<WelcomeScreen />} />
          <Route path="/cases" element={<CaseSelectScreen />} />
          <Route path="/investigate/:caseId" element={<InvestigationScreen />} />
          <Route path="/profile" element={<ProfileScreen />} />
          <Route path="/city" element={<CityMapScreen />} />
          <Route path="/academy" element={<AcademyScreen />} />
        </Routes>
      </BrowserRouter>
    </GameProvider>
  );
}
