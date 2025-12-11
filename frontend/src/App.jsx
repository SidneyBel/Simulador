import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import Navbar from './components/layout/Navbar';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import Dashboard from './pages/Dashboard';
import CreateScenario from './components/scenarios/CreateScenario';
import ScenarioEditor from './pages/ScenarioEditor';
import RunSimulation from './components/simulations/RunSimulation';
import SimulationResult from './components/simulations/SimulationResult';
import UserProfile from './pages/UserProfile';
import UsersList from './pages/UsersList';
import ScenariosList from './pages/ScenariosList';

const theme = createTheme({
  palette: {
    primary: { main: '#1976d2' },
    secondary: { main: '#dc004e' },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <Navbar />
          <Routes>
            {/* Rutas públicas */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Dashboard */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            {/* Ver Lista de Escenarios */}
            <Route
              path="/scenarios"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'TEACHER']}>
                  <ScenariosList />
                </ProtectedRoute>
              }
            />

            {/* Crear Escenario */}
            <Route
              path="/scenarios/create"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'TEACHER']}>
                  <CreateScenario />
                </ProtectedRoute>
              }
            />

            {/* Editar Escenario */}
            <Route
              path="/scenarios/edit/:scenarioId"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'TEACHER']}>
                  <ScenarioEditor />
                </ProtectedRoute>
              }
            />

            {/* Ejecutar Simulación */}
            <Route
              path="/simulations/:scenarioId"
              element={
                <ProtectedRoute>
                  <RunSimulation />
                </ProtectedRoute>
              }
            />

            {/* Resultado de Simulación */}
            <Route
              path="/simulation-result/:simulationId"
              element={
                <ProtectedRoute>
                  <SimulationResult />
                </ProtectedRoute>
              }
            />

            {/* Perfil */}
            <Route
              path="/profile/:userId"
              element={
                <ProtectedRoute>
                  <UserProfile />
                </ProtectedRoute>
              }
            />

            {/* Usuarios */}
            <Route
              path="/users"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'TEACHER']}>
                  <UsersList />
                </ProtectedRoute>
              }
            />

            {/* Redirecciones */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;