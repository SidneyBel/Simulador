import { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  Box,
  Avatar,
  Card,
  CardContent,
  Fade,
  Tooltip
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Visibility,
  School,
  TrendingUp,
  Assignment,
  Star,
  Publish,
  People
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { scenarioService } from '../../services/scenarioService';
import { useAuth } from '../../contexts/AuthContext';

const TeacherDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [scenarios, setScenarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalScenarios: 0,
    activeScenarios: 0,
    totalSimulations: 0
  });

  useEffect(() => {
    loadScenarios();
  }, []);

  const loadScenarios = async () => {
    try {
      const res = await scenarioService.getAll();
      const myScenarios = res.data.scenarios.filter(s => s.createdBy === user.id);
      setScenarios(myScenarios);
      
      setStats({
        totalScenarios: myScenarios.length,
        activeScenarios: myScenarios.filter(s => s.isActive).length,
        totalSimulations: 0
      });
    } catch (error) {
      console.error('Error cargando escenarios:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar este escenario?')) return;
    
    try {
      await scenarioService.delete(id);
      loadScenarios();
    } catch (error) {
      console.error('Error eliminando escenario:', error);
      alert('Error al eliminar el escenario');
    }
  };

  const handleTogglePublish = async (scenario) => {
    try {
      await scenarioService.update(scenario.id, { 
        isActive: !scenario.isActive 
      });
      loadScenarios();
    } catch (error) {
      console.error('Error cambiando estado:', error);
      alert('Error al cambiar el estado del escenario');
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'EASY': return 'success';
      case 'MEDIUM': return 'warning';
      case 'HARD': return 'error';
      default: return 'default';
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Header con Bienvenida */}
      <Fade in timeout={600}>
        <Paper sx={{ 
          p: 4, 
          mb: 4, 
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white'
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ width: 80, height: 80, bgcolor: 'rgba(255,255,255,0.2)' }}>
              {user?.name?.charAt(0).toUpperCase()}
            </Avatar>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                Panel de Profesor
              </Typography>
              <Typography variant="h6" sx={{ opacity: 0.95 }}>
                Bienvenido, {user?.name}
              </Typography>
            </Box>
          </Box>
        </Paper>
      </Fade>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <School color="primary" sx={{ fontSize: 40, mb: 1 }} />
                  <Typography variant="h4">{stats.totalScenarios}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Escenarios
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Star color="success" sx={{ fontSize: 40, mb: 1 }} />
                  <Typography variant="h4">{stats.activeScenarios}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Escenarios Activos
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Assignment color="warning" sx={{ fontSize: 40, mb: 1 }} />
                  <Typography variant="h4">{stats.totalSimulations}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Simulaciones Realizadas
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Acciones Rápidas */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Acciones Rápidas
        </Typography>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12} md={4}>
            <Button
              fullWidth
              variant="contained"
              startIcon={<Add />}
              onClick={() => navigate('/scenarios/create')}
              sx={{ py: 1.5 }}
            >
              Crear Nuevo Escenario
            </Button>
          </Grid>
          <Grid item xs={12} md={4}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<People />}
              onClick={() => navigate('/users')}
              sx={{ py: 1.5 }}
            >
              Ver Mis Estudiantes
            </Button>
          </Grid>
          <Grid item xs={12} md={4}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<TrendingUp />}
              onClick={() => navigate('/reports')}
              sx={{ py: 1.5 }}
              disabled
            >
              Ver Reportes
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Tabla de Escenarios */}
      <Paper sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box>
            <School sx={{ fontSize: 30, mr: 1, verticalAlign: 'middle', color: 'primary.main' }} />
            <Typography variant="h5" component="span" sx={{ verticalAlign: 'middle' }}>
              Mis Escenarios
            </Typography>
          </Box>
        </Box>
        
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Título</TableCell>
                <TableCell>Dificultad</TableCell>
                <TableCell>Presupuesto</TableCell>
                <TableCell>Estado</TableCell>
                <TableCell align="center">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {scenarios.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5}>
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                      <School sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
                      <Typography variant="h6" color="text.secondary">
                        No has creado escenarios aún
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        ¡Crea tu primer escenario para comenzar!
                      </Typography>
                      <Button
                        variant="contained"
                        startIcon={<Add />}
                        onClick={() => navigate('/scenarios/create')}
                      >
                        Crear Escenario
                      </Button>
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                scenarios.map((scenario) => (
                  <TableRow key={scenario.id} hover>
                    <TableCell>
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>
                        {scenario.title}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={scenario.difficulty}
                        color={getDifficultyColor(scenario.difficulty)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        ${parseFloat(scenario.initialBudget).toLocaleString()}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={scenario.isActive ? 'Publicado' : 'Borrador'}
                        color={scenario.isActive ? 'success' : 'default'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Tooltip title="Ver detalles">
                        <IconButton
                          onClick={() => navigate(`/scenarios/${scenario.id}`)}
                          sx={{ color: '#667eea' }}
                        >
                          <Visibility />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Editar">
                        <IconButton
                          onClick={() => navigate(`/scenarios/edit/${scenario.id}`)}
                          sx={{ color: '#f5576c' }}
                        >
                          <Edit />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title={scenario.isActive ? 'Despublicar' : 'Publicar'}>
                        <IconButton
                          onClick={() => handleTogglePublish(scenario)}
                          sx={{ color: scenario.isActive ? 'warning.main' : 'success.main' }}
                        >
                          <Publish />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Eliminar">
                        <IconButton
                          onClick={() => handleDelete(scenario.id)}
                          sx={{ color: 'error.main' }}
                        >
                          <Delete />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Container>
  );
};

export default TeacherDashboard;