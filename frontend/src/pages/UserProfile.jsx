import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Box,
  Avatar,
  Chip,
  Grid,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  CircularProgress,
  Divider
} from '@mui/material';
import {
  Person,
  Email,
  School,
  TrendingUp,
  EmojiEvents,
  Timer,
  ArrowBack,
  Assessment
} from '@mui/icons-material';
import { profileService } from '../services/profileService';
import { useAuth } from '../contexts/AuthContext';

const UserProfile = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, [userId]);

  const loadProfile = async () => {
    try {
      const res = await profileService.getUserProfile(userId);
      setProfile(res.data);
    } catch (error) {
      console.error('Error cargando perfil:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'ADMIN': return 'error';
      case 'TEACHER': return 'warning';
      case 'STUDENT': return 'success';
      default: return 'default';
    }
  };

  const getRoleLabel = (role) => {
    switch (role) {
      case 'ADMIN': return 'Administrador';
      case 'TEACHER': return 'Profesor';
      case 'STUDENT': return 'Estudiante';
      default: return role;
    }
  };

  const getScoreColor = (score) => {
    if (score >= 90) return 'success';
    if (score >= 70) return 'info';
    if (score >= 50) return 'warning';
    return 'error';
  };

  if (loading) {
    return (
      <Container sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <CircularProgress />
      </Container>
    );
  }

  if (!profile) {
    return (
      <Container sx={{ mt: 4 }}>
        <Typography>Usuario no encontrado</Typography>
      </Container>
    );
  }

  const { user, stats } = profile;

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Button
        startIcon={<ArrowBack />}
        onClick={() => navigate(-1)}
        sx={{ mb: 3 }}
      >
        Volver
      </Button>

      <Grid container spacing={3}>
        {/* Información del Usuario */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, textAlign: 'center' }}>
            <Avatar
              sx={{
                width: 120,
                height: 120,
                mx: 'auto',
                mb: 2,
                bgcolor: 'primary.main',
                fontSize: '3rem'
              }}
            >
              {user.name.charAt(0).toUpperCase()}
            </Avatar>
            <Typography variant="h5" gutterBottom>
              {user.name}
            </Typography>
            <Chip
              label={getRoleLabel(user.role)}
              color={getRoleColor(user.role)}
              sx={{ mb: 2 }}
            />
            <Divider sx={{ my: 2 }} />
            <Box sx={{ textAlign: 'left' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <Email sx={{ mr: 1, color: 'text.secondary' }} />
                <Typography variant="body2" color="text.secondary">
                  {user.email}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Person sx={{ mr: 1, color: 'text.secondary' }} />
                <Typography variant="body2" color="text.secondary">
                  ID: {user.id}
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>

        {/* Estadísticas */}
        <Grid item xs={12} md={8}>
          <Grid container spacing={2}>
            <Grid item xs={6} md={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <School color="primary" sx={{ fontSize: 40, mb: 1 }} />
                  <Typography variant="h4">{stats.totalSimulations}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Simulaciones
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={6} md={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <EmojiEvents color="success" sx={{ fontSize: 40, mb: 1 }} />
                  <Typography variant="h4">{stats.completed}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Completadas
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={6} md={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <TrendingUp color="info" sx={{ fontSize: 40, mb: 1 }} />
                  <Typography variant="h4">{stats.avgScore}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Promedio
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={6} md={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Assessment color="warning" sx={{ fontSize: 40, mb: 1 }} />
                  <Typography variant="h4">{stats.bestScore}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Mejor Score
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Últimas Simulaciones */}
          {user.simulations && user.simulations.length > 0 && (
            <Paper sx={{ mt: 3, p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Últimas Simulaciones
              </Typography>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Escenario</TableCell>
                      <TableCell>Score</TableCell>
                      <TableCell>Estado</TableCell>
                      <TableCell>Fecha</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {user.simulations.map((sim) => (
                      <TableRow key={sim.id}>
                        <TableCell>{sim.scenario?.title || 'N/A'}</TableCell>
                        <TableCell>
                          <Chip
                            label={sim.score}
                            color={getScoreColor(sim.score)}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={sim.status === 'COMPLETED' ? 'Completada' : sim.status}
                            color={sim.status === 'COMPLETED' ? 'success' : 'default'}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          {new Date(sim.createdAt).toLocaleDateString('es-ES')}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          )}

          {/* Escenarios Creados (solo para profesores) */}
          {user.role === 'TEACHER' && user.scenarios && user.scenarios.length > 0 && (
            <Paper sx={{ mt: 3, p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Escenarios Creados
              </Typography>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Título</TableCell>
                      <TableCell>Dificultad</TableCell>
                      <TableCell>Estado</TableCell>
                      <TableCell>Fecha</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {user.scenarios.map((scenario) => (
                      <TableRow 
                        key={scenario.id}
                        onClick={() => navigate(`/scenarios/${scenario.id}`)}
                        sx={{ cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
                      >
                        <TableCell>{scenario.title}</TableCell>
                        <TableCell>
                          <Chip
                            label={scenario.difficulty}
                            color={
                              scenario.difficulty === 'EASY' ? 'success' :
                              scenario.difficulty === 'MEDIUM' ? 'warning' : 'error'
                            }
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={scenario.isActive ? 'Activo' : 'Borrador'}
                            color={scenario.isActive ? 'success' : 'default'}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          {new Date(scenario.createdAt).toLocaleDateString('es-ES')}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          )}
        </Grid>
      </Grid>
    </Container>
  );
};

export default UserProfile;