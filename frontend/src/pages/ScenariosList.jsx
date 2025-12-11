import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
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
  Alert,
  CircularProgress,
  Card,
  CardContent,
  Grid,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Visibility,
  ArrowBack,
  Publish,
  Assessment,
  School,
  TrendingUp,
  Assignment
} from '@mui/icons-material';
import { scenarioService } from '../services/scenarioService';
import { useAuth } from '../contexts/AuthContext';

const ScenariosList = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [scenarios, setScenarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteDialog, setDeleteDialog] = useState({ open: false, scenario: null });
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    byDifficulty: { EASY: 0, MEDIUM: 0, HARD: 0 }
  });

  useEffect(() => {
    loadScenarios();
  }, []);

  const loadScenarios = async () => {
    try {
      const res = await scenarioService.getAll();
      const scenariosData = res.data.scenarios;
      setScenarios(scenariosData);

      // Calcular estadísticas
      const stats = {
        total: scenariosData.length,
        active: scenariosData.filter(s => s.isActive).length,
        byDifficulty: {
          EASY: scenariosData.filter(s => s.difficulty === 'EASY').length,
          MEDIUM: scenariosData.filter(s => s.difficulty === 'MEDIUM').length,
          HARD: scenariosData.filter(s => s.difficulty === 'HARD').length
        }
      };
      setStats(stats);
    } catch (error) {
      console.error('Error cargando escenarios:', error);
      setError('Error al cargar los escenarios');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteDialog.scenario) return;

    try {
      await scenarioService.delete(deleteDialog.scenario.id);
      setDeleteDialog({ open: false, scenario: null });
      loadScenarios();
    } catch (error) {
      console.error('Error eliminando escenario:', error);
      setError('Error al eliminar el escenario');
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
      setError('Error al cambiar el estado del escenario');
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

  const getDifficultyLabel = (difficulty) => {
    switch (difficulty) {
      case 'EASY': return 'Fácil';
      case 'MEDIUM': return 'Medio';
      case 'HARD': return 'Difícil';
      default: return difficulty;
    }
  };

  const canEdit = (scenario) => {
    return user.role === 'ADMIN' || scenario.createdBy === user.id;
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate('/dashboard')}
          sx={{ mb: 2 }}
        >
          Volver al Dashboard
        </Button>
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 700 }}>
              Gestión de Escenarios
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Administra todos los escenarios de simulación
            </Typography>
          </Box>
          {(user.role === 'ADMIN' || user.role === 'TEACHER') && (
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => navigate('/scenarios/create')}
              sx={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                px: 3,
                py: 1.5,
                fontWeight: 600
              }}
            >
              Crear Escenario
            </Button>
          )}
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h3" sx={{ fontWeight: 700 }}>
                    {stats.total}
                  </Typography>
                  <Typography variant="body2">
                    Total Escenarios
                  </Typography>
                </Box>
                <Assignment sx={{ fontSize: 50, opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h3" sx={{ fontWeight: 700 }}>
                    {stats.active}
                  </Typography>
                  <Typography variant="body2">
                    Activos
                  </Typography>
                </Box>
                <Publish sx={{ fontSize: 50, opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h3" sx={{ fontWeight: 700 }}>
                    {stats.byDifficulty.EASY}
                  </Typography>
                  <Typography variant="body2">
                    Fáciles
                  </Typography>
                </Box>
                <School sx={{ fontSize: 50, opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h3" sx={{ fontWeight: 700 }}>
                    {stats.byDifficulty.HARD}
                  </Typography>
                  <Typography variant="body2">
                    Difíciles
                  </Typography>
                </Box>
                <TrendingUp sx={{ fontSize: 50, opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabla de Escenarios */}
      <Paper sx={{ width: '100%', overflow: 'hidden' }}>
        <TableContainer sx={{ maxHeight: 600 }}>
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, background: '#f5f5f5' }}>Título</TableCell>
                <TableCell sx={{ fontWeight: 700, background: '#f5f5f5' }}>Creador</TableCell>
                <TableCell sx={{ fontWeight: 700, background: '#f5f5f5' }}>Dificultad</TableCell>
                <TableCell sx={{ fontWeight: 700, background: '#f5f5f5' }}>Presupuesto</TableCell>
                <TableCell sx={{ fontWeight: 700, background: '#f5f5f5' }}>Tiempo</TableCell>
                <TableCell sx={{ fontWeight: 700, background: '#f5f5f5' }}>Estado</TableCell>
                <TableCell sx={{ fontWeight: 700, background: '#f5f5f5' }} align="center">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {scenarios.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                    <Box>
                      <Assignment sx={{ fontSize: 80, color: 'text.disabled', mb: 2 }} />
                      <Typography variant="h6" color="text.secondary" gutterBottom>
                        No hay escenarios disponibles
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                        Crea tu primer escenario para comenzar
                      </Typography>
                      {(user.role === 'ADMIN' || user.role === 'TEACHER') && (
                        <Button
                          variant="contained"
                          startIcon={<Add />}
                          onClick={() => navigate('/scenarios/create')}
                        >
                          Crear Escenario
                        </Button>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                scenarios.map((scenario) => (
                  <TableRow 
                    key={scenario.id}
                    hover
                    sx={{ '&:hover': { backgroundColor: 'rgba(102, 126, 234, 0.05)' } }}
                  >
                    <TableCell>
                      <Typography variant="body1" sx={{ fontWeight: 600 }}>
                        {scenario.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {scenario.description?.substring(0, 60)}...
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {scenario.creator?.name || 'N/A'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={getDifficultyLabel(scenario.difficulty)}
                        color={getDifficultyColor(scenario.difficulty)}
                        size="small"
                        sx={{ fontWeight: 600 }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        ${parseFloat(scenario.initialBudget).toLocaleString()}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {scenario.timeLimitMinutes} min
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={scenario.isActive ? 'Activo' : 'Borrador'}
                        color={scenario.isActive ? 'success' : 'default'}
                        size="small"
                        sx={{ fontWeight: 600 }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                        <Tooltip title="Ver detalles">
                          <IconButton
                            size="small"
                            onClick={() => navigate(`/scenarios/${scenario.id}`)}
                            sx={{ color: '#667eea' }}
                          >
                            <Visibility />
                          </IconButton>
                        </Tooltip>
                        
                        {canEdit(scenario) && (
                          <>
                            <Tooltip title="Editar">
                              <IconButton
                                size="small"
                                onClick={() => navigate(`/scenarios/edit/${scenario.id}`)}
                                sx={{ color: '#f5576c' }}
                              >
                                <Edit />
                              </IconButton>
                            </Tooltip>
                            
                            <Tooltip title={scenario.isActive ? 'Despublicar' : 'Publicar'}>
                              <IconButton
                                size="small"
                                onClick={() => handleTogglePublish(scenario)}
                                sx={{ color: scenario.isActive ? 'warning.main' : 'success.main' }}
                              >
                                <Publish />
                              </IconButton>
                            </Tooltip>
                            
                            <Tooltip title="Eliminar">
                              <IconButton
                                size="small"
                                onClick={() => setDeleteDialog({ open: true, scenario })}
                                sx={{ color: 'error.main' }}
                              >
                                <Delete />
                              </IconButton>
                            </Tooltip>
                          </>
                        )}

                        <Tooltip title="Ver estadísticas">
                          <IconButton
                            size="small"
                            onClick={() => navigate(`/scenarios/${scenario.id}/stats`)}
                            sx={{ color: 'info.main' }}
                          >
                            <Assessment />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Diálogo de Confirmación de Eliminación */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, scenario: null })}
      >
        <DialogTitle>Confirmar Eliminación</DialogTitle>
        <DialogContent>
          <DialogContentText>
            ¿Estás seguro de que deseas eliminar el escenario "{deleteDialog.scenario?.title}"?
            Esta acción no se puede deshacer.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, scenario: null })}>
            Cancelar
          </Button>
          <Button onClick={handleDelete} color="error" variant="contained">
            Eliminar
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ScenariosList;