import { useState, useEffect, useCallback } from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Button,
  Card,
  CardContent,
  CardActions,
  Chip,
  Box,
  Alert,
  LinearProgress,
  Avatar,
  Fade,
  CircularProgress
} from '@mui/material';
import {
  PlayArrow,
  History,
  EmojiEvents,
  Speed,
  TrendingUp,
  Star,
  School,
  Timer
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { scenarioService } from '../../services/scenarioService';
import { simulationService } from '../../services/simulationService';
import { useAuth } from '../../contexts/AuthContext';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [scenarios, setScenarios] = useState([]);
  const [recentSimulations, setRecentSimulations] = useState([]);
  const [stats, setStats] = useState({ total: 0, avgScore: 0, completed: 0 });
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const [scenariosRes, simulationsRes] = await Promise.all([
        scenarioService.getAll({ isActive: true }),
        simulationService.getUserSimulations(user.id)
      ]);

      setScenarios(scenariosRes.data.scenarios);
      
      const sims = simulationsRes.data.simulations;
      setRecentSimulations(sims.slice(0, 5));
      
      const completed = sims.filter(s => s.status === 'COMPLETED').length;
      const avgScore = sims.length > 0 
        ? (sims.reduce((sum, s) => sum + s.score, 0) / sims.length).toFixed(1)
        : 0;
      
      setStats({
        total: sims.length,
        avgScore,
        completed
      });
    } catch (error) {
      console.error('Error cargando datos:', error);
    } finally {
      setLoading(false);
    }
  }, [user.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'EASY': return 'success';
      case 'MEDIUM': return 'warning';
      case 'HARD': return 'error';
      default: return 'default';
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
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Fade in timeout={800}>
        <Paper
          elevation={0}
          sx={{
            mb: 4,
            p: 4,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderRadius: 3,
            color: 'white'
          }}
        >
          <Box display="flex" alignItems="center" gap={3}>
            <Avatar
              sx={{
                width: 80,
                height: 80,
                fontSize: '2rem',
                background: 'rgba(255, 255, 255, 0.2)',
                border: '3px solid rgba(255, 255, 255, 0.3)'
              }}
            >
              {user?.name?.charAt(0).toUpperCase()}
            </Avatar>
            <Box>
              <Typography variant="h4" fontWeight={700} gutterBottom>
                ¡Bienvenido de vuelta, {user?.name?.split(' ')[0]}! 
              </Typography>
              <Typography variant="h6" sx={{ opacity: 0.9 }}>
                ¿Listo para mejorar tus habilidades de decisión?
              </Typography>
            </Box>
          </Box>
        </Paper>
      </Fade>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Card elevation={3} sx={{ borderRadius: 3 }}>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h4" fontWeight={700} color="primary">
                    {stats.avgScore}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" fontWeight={600}>
                    Puntuación Promedio
                  </Typography>
                </Box>
                <EmojiEvents sx={{ fontSize: 48, color: '#ffd700' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card elevation={3} sx={{ borderRadius: 3 }}>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h4" fontWeight={700} color="success.main">
                    {stats.completed}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" fontWeight={600}>
                    Completadas
                  </Typography>
                </Box>
                <Star sx={{ fontSize: 48, color: '#4caf50' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card elevation={3} sx={{ borderRadius: 3 }}>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h4" fontWeight={700} color="info.main">
                    {stats.total}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" fontWeight={600}>
                    Total Simulaciones
                  </Typography>
                </Box>
                <TrendingUp sx={{ fontSize: 48, color: '#2196f3' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={4}>
        {/* Escenarios Disponibles */}
        <Grid item xs={12} lg={8}>
          <Paper elevation={3} sx={{ p: 3, borderRadius: 3 }}>
            <Box display="flex" alignItems="center" gap={2} mb={3}>
              <School sx={{ fontSize: 32, color: '#667eea' }} />
              <Typography variant="h5" fontWeight={700}>
                Escenarios Disponibles
              </Typography>
            </Box>
            
            {scenarios.length === 0 ? (
              <Alert severity="info">
                No hay escenarios disponibles actualmente
              </Alert>
            ) : (
              <Grid container spacing={3}>
                {scenarios.map((scenario, index) => (
                  <Grid item xs={12} key={scenario.id}>
                    <Fade in timeout={800 + index * 200}>
                      <Card 
                        elevation={2}
                        sx={{
                          borderRadius: 3,
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            transform: 'translateY(-8px)',
                            boxShadow: '0 12px 40px rgba(102, 126, 234, 0.3)'
                          }
                        }}
                      >
                        <CardContent>
                          <Box display="flex" justifyContent="space-between" alignItems="start" mb={2}>
                            <Box>
                              <Typography variant="h6" fontWeight={700} gutterBottom>
                                {scenario.title}
                              </Typography>
                              <Chip 
                                label={scenario.difficulty === 'EASY' ? 'Fácil' : scenario.difficulty === 'MEDIUM' ? 'Medio' : 'Difícil'}
                                color={getDifficultyColor(scenario.difficulty)}
                                size="small"
                                sx={{ fontWeight: 600 }}
                              />
                            </Box>
                          </Box>
                          
                          <Typography variant="body2" color="text.secondary" paragraph>
                            {scenario.description}
                          </Typography>
                          
                          <Box display="flex" gap={1} flexWrap="wrap">
                            <Chip 
                              icon={<Timer />}
                              size="small"
                              label={`${scenario.timeLimitMinutes} min`}
                              sx={{ 
                                fontWeight: 600,
                                background: 'linear-gradient(135deg, rgba(245, 87, 108, 0.15), rgba(240, 147, 251, 0.15))',
                                border: '1px solid rgba(245, 87, 108, 0.3)'
                              }}
                            />
                          </Box>
                        </CardContent>
                        
                        <CardActions sx={{ p: 2, pt: 0 }}>
                          <Button
                            fullWidth
                            variant="contained"
                            startIcon={<PlayArrow />}
                            onClick={() => navigate(`/simulations/${scenario.id}`)}
                            sx={{
                              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                              fontWeight: 700,
                              textTransform: 'none',
                              borderRadius: 2,
                              py: 1.3,
                              fontSize: '1rem',
                              boxShadow: '0 4px 20px rgba(102, 126, 234, 0.4)',
                              transition: 'all 0.3s ease',
                              '&:hover': {
                                transform: 'scale(1.03)',
                                boxShadow: '0 8px 30px rgba(102, 126, 234, 0.6)'
                              }
                            }}
                          >
                            Iniciar Simulación
                          </Button>
                        </CardActions>
                      </Card>
                    </Fade>
                  </Grid>
                ))}
              </Grid>
            )}
          </Paper>
        </Grid>

        {/* Historial Reciente */}
        <Grid item xs={12} lg={4}>
          <Paper elevation={3} sx={{ p: 3, borderRadius: 3 }}>
            <Box display="flex" alignItems="center" gap={2} mb={3}>
              <History sx={{ fontSize: 32, color: '#f5576c' }} />
              <Typography variant="h5" fontWeight={700}>
                Historial Reciente
              </Typography>
            </Box>
            
            {recentSimulations.length === 0 ? (
              <Box textAlign="center" py={4}>
                <School sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
                <Typography variant="body1" color="text.secondary" gutterBottom>
                  No has completado simulaciones aún
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  ¡Comienza tu primera simulación!
                </Typography>
              </Box>
            ) : (
              <Box>
                {recentSimulations.map((sim) => (
                  <Card 
                    key={sim.id} 
                    elevation={1}
                    sx={{ 
                      mb: 2,
                      borderRadius: 2,
                      transition: 'all 0.2s',
                      '&:hover': { 
                        transform: 'translateX(8px)',
                        boxShadow: 3
                      }
                    }}
                  >
                    <CardContent sx={{ py: 2 }}>
                      <Typography variant="body2" fontWeight={600} gutterBottom>
                        {sim.scenario?.title}
                      </Typography>
                      <Box display="flex" alignItems="center" gap={1} mb={1}>
                        <Chip 
                          label={`${sim.score} pts`}
                          color={getScoreColor(sim.score)}
                          size="small"
                          sx={{ fontWeight: 600 }}
                        />
                        <Chip 
                          label={sim.status === 'COMPLETED' ? 'Completado' : 'En progreso'}
                          size="small"
                          variant="outlined"
                        />
                      </Box>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(sim.createdAt).toLocaleDateString('es-ES', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </Typography>
                    </CardContent>
                  </Card>
                ))}
                
                <Button
                  fullWidth
                  variant="outlined"
                  onClick={() => navigate('/my-simulations')}
                  sx={{
                    mt: 2,
                    borderRadius: 2,
                    textTransform: 'none',
                    fontWeight: 700,
                    borderWidth: 2,
                    borderColor: '#f093fb',
                    color: '#f5576c',
                    '&:hover': {
                      borderWidth: 2,
                      borderColor: '#f5576c',
                      background: 'rgba(245, 87, 108, 0.1)'
                    }
                  }}
                >
                  Ver Todas las Simulaciones
                </Button>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default StudentDashboard;