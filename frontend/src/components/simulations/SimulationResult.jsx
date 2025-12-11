import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Button,
  Box,
  Chip,
  Card,
  CardContent,
  Grid,
  Divider,
  Alert,
  CircularProgress,
  LinearProgress
} from '@mui/material';
import {
  CheckCircle,
  Cancel,
  TrendingUp,
  AccessTime,
  AttachMoney,
  Home,
  Replay,
  EmojiEvents
} from '@mui/icons-material';
import { simulationService } from '../../services/simulationService';

const SimulationResult = () => {
  const { simulationId } = useParams();
  const navigate = useNavigate();
  const [simulation, setSimulation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSimulation = useCallback(async () => {
    try {
      const res = await simulationService.getById(simulationId);
      setSimulation(res.data.simulation);
    } catch (err) {
      console.error('Error al cargar simulación:', err);
      setError('Error al cargar los resultados de la simulación');
    } finally {
      setLoading(false);
    }
  }, [simulationId]);

  useEffect(() => {
    loadSimulation();
  }, [loadSimulation]);

  const getScoreColor = (score) => {
    if (score >= 90) return 'success';
    if (score >= 70) return 'info';
    if (score >= 50) return 'warning';
    return 'error';
  };

  const getScoreLabel = (score) => {
    if (score >= 90) return 'Excelente';
    if (score >= 70) return 'Bueno';
    if (score >= 50) return 'Regular';
    return 'Necesita Mejorar';
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'COMPLETED':
        return <CheckCircle sx={{ fontSize: 80, color: '#4caf50' }} />;
      case 'FAILED':
        return <Cancel sx={{ fontSize: 80, color: '#f44336' }} />;
      default:
        return <AccessTime sx={{ fontSize: 80, color: '#ff9800' }} />;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'COMPLETED':
        return '¡Simulación Completada!';
      case 'FAILED':
        return 'Simulación Fallida';
      default:
        return 'En Progreso';
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error || !simulation) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Alert severity="error" sx={{ mb: 3 }}>
          {error || 'Simulación no encontrada'}
        </Alert>
        <Button 
          variant="contained" 
          onClick={() => navigate('/dashboard')}
          startIcon={<Home />}
        >
          Volver al Dashboard
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header de Resultado */}
      <Paper
        elevation={0}
        sx={{
          mb: 4,
          p: 4,
          textAlign: 'center',
          background: simulation.status === 'COMPLETED' 
            ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
            : 'linear-gradient(135deg, #f5576c 0%, #f093fb 100%)',
          color: 'white',
          borderRadius: 3
        }}
      >
        {getStatusIcon(simulation.status)}
        <Typography variant="h3" fontWeight={700} gutterBottom sx={{ mt: 2 }}>
          {getStatusText(simulation.status)}
        </Typography>
        <Typography variant="h6" sx={{ opacity: 0.9 }}>
          {simulation.scenario?.title}
        </Typography>
      </Paper>

      {/* Score Principal */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Card elevation={3} sx={{ borderRadius: 3, textAlign: 'center', p: 3 }}>
            <EmojiEvents sx={{ fontSize: 48, color: '#ffd700', mb: 1 }} />
            <Typography variant="h2" fontWeight={700} color="primary">
              {simulation.score}
            </Typography>
            <Typography variant="body1" color="text.secondary" fontWeight={600}>
              Puntuación
            </Typography>
            <Chip 
              label={getScoreLabel(simulation.score)}
              color={getScoreColor(simulation.score)}
              sx={{ mt: 2, fontWeight: 700 }}
            />
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card elevation={3} sx={{ borderRadius: 3, textAlign: 'center', p: 3 }}>
            <AttachMoney sx={{ fontSize: 48, color: '#4caf50', mb: 1 }} />
            <Typography variant="h4" fontWeight={700} color="success.main">
              ${parseFloat(simulation.finalBudget).toLocaleString()}
            </Typography>
            <Typography variant="body1" color="text.secondary" fontWeight={600}>
              Presupuesto Final
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
              Inicial: ${parseFloat(simulation.scenario?.initialBudget || 0).toLocaleString()}
            </Typography>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card elevation={3} sx={{ borderRadius: 3, textAlign: 'center', p: 3 }}>
            <AccessTime sx={{ fontSize: 48, color: '#2196f3', mb: 1 }} />
            <Typography variant="h4" fontWeight={700} color="info.main">
              {Math.floor(simulation.timeTakenSeconds / 60)}:{String(simulation.timeTakenSeconds % 60).padStart(2, '0')}
            </Typography>
            <Typography variant="body1" color="text.secondary" fontWeight={600}>
              Tiempo Empleado
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
              Límite: {simulation.scenario?.timeLimitMinutes} minutos
            </Typography>
          </Card>
        </Grid>
      </Grid>

      {/* Barra de Progreso del Score */}
      <Paper elevation={3} sx={{ p: 3, mb: 4, borderRadius: 3 }}>
        <Typography variant="h6" fontWeight={700} gutterBottom>
          Nivel de Desempeño
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ flexGrow: 1 }}>
            <LinearProgress 
              variant="determinate" 
              value={simulation.score} 
              sx={{ 
                height: 12, 
                borderRadius: 2,
                backgroundColor: 'rgba(0,0,0,0.1)',
                '& .MuiLinearProgress-bar': {
                  backgroundColor: simulation.score >= 70 ? '#4caf50' : simulation.score >= 50 ? '#ff9800' : '#f44336'
                }
              }}
            />
          </Box>
          <Typography variant="h6" fontWeight={700}>
            {simulation.score}%
          </Typography>
        </Box>
      </Paper>

      {/* Decisiones Tomadas */}
      <Paper elevation={3} sx={{ p: 3, mb: 4, borderRadius: 3 }}>
        <Typography variant="h5" fontWeight={700} gutterBottom>
          Decisiones Tomadas
        </Typography>
        <Divider sx={{ mb: 3 }} />
        {simulation.decisionsMade && simulation.decisionsMade.length > 0 ? (
          <Grid container spacing={2}>
            {simulation.decisionsMade.map((decision, index) => (
              <Grid item xs={12} key={index}>
                <Card 
                  variant="outlined" 
                  sx={{ 
                    borderRadius: 2,
                    borderLeft: `4px solid ${decision.budgetImpact >= 0 ? '#4caf50' : '#f44336'}`
                  }}
                >
                  <CardContent>
                    <Box display="flex" justifyContent="space-between" alignItems="start">
                      <Box flex={1}>
                        <Typography variant="h6" fontWeight={600} gutterBottom>
                          Decisión {index + 1}
                        </Typography>
                        <Typography variant="body1" color="text.secondary" paragraph>
                          {decision.text}
                        </Typography>
                      </Box>
                      <Box textAlign="right" ml={2}>
                        <Chip 
                          label={`${decision.budgetImpact >= 0 ? '+' : ''}$${Math.abs(decision.budgetImpact).toLocaleString()}`}
                          color={decision.budgetImpact >= 0 ? 'success' : 'error'}
                          size="small"
                          sx={{ mb: 1, fontWeight: 700 }}
                        />
                        <Chip 
                          label={`${decision.scoreImpact} pts`}
                          color="primary"
                          size="small"
                          sx={{ fontWeight: 700 }}
                        />
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        ) : (
          <Alert severity="info">No se registraron decisiones</Alert>
        )}
      </Paper>

      {/* Feedback */}
      {simulation.feedback && (
        <Paper elevation={3} sx={{ p: 3, mb: 4, borderRadius: 3 }}>
          <Typography variant="h5" fontWeight={700} gutterBottom>
            Retroalimentación
          </Typography>
          <Divider sx={{ mb: 3 }} />
          <Box 
            sx={{ 
              p: 3, 
              bgcolor: 'rgba(102, 126, 234, 0.1)', 
              borderRadius: 2,
              borderLeft: '4px solid #667eea'
            }}
          >
            <Typography 
              variant="body1" 
              sx={{ whiteSpace: 'pre-line', lineHeight: 1.8 }}
            >
              {simulation.feedback}
            </Typography>
          </Box>
        </Paper>
      )}

      {/* Botones de Acción */}
      <Box display="flex" gap={2} justifyContent="center" flexWrap="wrap">
        <Button
          variant="contained"
          size="large"
          startIcon={<Home />}
          onClick={() => navigate('/dashboard')}
          sx={{
            px: 4,
            py: 1.5,
            borderRadius: 2,
            fontWeight: 700,
            textTransform: 'none',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            boxShadow: '0 4px 20px rgba(102, 126, 234, 0.4)',
            '&:hover': {
              boxShadow: '0 8px 30px rgba(102, 126, 234, 0.6)',
            }
          }}
        >
          Volver al Dashboard
        </Button>
        
        {simulation.scenario?.id && (
          <Button
            variant="outlined"
            size="large"
            startIcon={<Replay />}
            onClick={() => navigate(`/simulations/${simulation.scenario.id}`)}
            sx={{
              px: 4,
              py: 1.5,
              borderRadius: 2,
              fontWeight: 700,
              textTransform: 'none',
              borderWidth: 2,
              borderColor: '#667eea',
              color: '#667eea',
              '&:hover': {
                borderWidth: 2,
                borderColor: '#764ba2',
                background: 'rgba(102, 126, 234, 0.1)'
              }
            }}
          >
            Reintentar Escenario
          </Button>
        )}
      </Box>
    </Container>
  );
};

export default SimulationResult;