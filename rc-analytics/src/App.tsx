import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Matches from './pages/Matches';
import Tagger from './pages/Tagger';
import Teams from './pages/Teams';
import Taxonomy from './pages/Taxonomy';
import Reports from './pages/Reports';
import ReportEditor from './pages/ReportEditor';
import SearchPage from './pages/SearchPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/partidos" element={<Matches />} />
        <Route path="/partidos/:matchId" element={<Tagger />} />
        <Route path="/equipos" element={<Teams />} />
        <Route path="/taxonomia" element={<Taxonomy />} />
        <Route path="/informes" element={<Reports />} />
        <Route path="/informes/:reportId" element={<ReportEditor />} />
        <Route path="/buscar" element={<SearchPage />} />
        <Route path="/ajustes" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
