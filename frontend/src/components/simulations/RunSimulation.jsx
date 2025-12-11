import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Button,
  Box,
  RadioGroup,
  FormControlLabel,
  Radio,
  Alert,
  Chip,
  CircularProgress,
  Card,
  CardContent,
  Divider,
  LinearProgress,
  Fade
} from '@mui/material';
import {
  Timer,
  AttachMoney,
  TrendingUp,
  ArrowBack,
  PlayArrow,
  School
} from '@mui/icons-material';
import { scenarioService } from '../../services/scenarioService';
import { simulationService } from '../../services/simulationService';

const RunSimulation = () => {
  const { scenarioId } = useParams();
  const navigate = useNavigate();
  const [scenario, setScenario] = useState(null);
  const [selectedDecision, setSelectedDecision] = useState('');
  const [startTime] = useState(Date.now());
  const [elapsedTime, setElapsedTime] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadScenario = useCallback(async () => {
    try {
      const res = await scenarioService.getById(scenarioId);
      setScenario(res.data.scenario);
    } catch (err) {
      console.error('Error al cargar escenario:', err);
      setError('Error cargando el escenario');
    } finally {
      setLoading(false);
    }
  }, [scenarioId]);

  useEffect(() => {
    loadScenario();
  }, [loadScenario]);

  // Timer en vivo
  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);

    return () => clearInterval(timer);
  }, [startTime]);

  const handleSubmit = async () => {
    if (!selectedDecision) {
      alert('Por favor selecciona una decisión');
      return;
    }

    setSubmitting(true);
    const timeTaken = Math.floor((Date.now() - startTime) / 1000);

    try {
      const result = await simulationService.run({
        scenarioId: parseInt(scenarioId),
        decisionIds: [parseInt(selectedDecision)],
        timeTakenSeconds: timeTaken
      });

      navigate(`/simulation-result/${result.data.simulation.id}`);
    } catch (err) {
      console.error('Error al ejecutar simulación:', err);
      setError('Error ejecutando la simulación');
      setSubmitting(false);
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

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${String(secs).padStart(2, '0')}`;
  };

  const getTimeProgress = () => {
    if (!scenario) return 0;
    const limit = scenario.timeLimitMinutes * 60;
    return Math.min((elapsedTime / limit) * 100, 100);
  };

  const isTimeWarning = () => {
    if (!scenario) return false;
    const limit = scenario.timeLimitMinutes * 60;
    return elapsedTime > limit * 0.75;
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error || !scenario) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Alert severity="error" sx={{ mb: 3 }}>
          {error || 'Escenario no encontrado'}
        </Alert>
        <Button 
          variant="contained" 
          startIcon={<ArrowBack />}
          onClick={() => navigate('/dashboard')}
        >
          Volver al Dashboard
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Fade in timeout={600}>
        <Box>
          {/* Header */}
          <Paper
            elevation={0}
            sx={{
              mb: 4,
              p: 4,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              borderRadius: 3
            }}
          >
            <Button
              startIcon={<ArrowBack />}
              onClick={() => navigate('/dashboard')}
              sx={{ 
                color: 'white', 
                mb: 2,
                '&:hover': { background: 'rgba(255,255,255,0.1)' }
              }}
            >
              Volver
            </Button>
            
            <Box display="flex" alignItems="center" gap={2} mb={2}>
              <School sx={{ fontSize: 40 }} />
              <Box>
                <Typography variant="h4" fontWeight={700}>
                  {scenario.title}
                </Typography>
                <Box display="flex" gap={1} mt={1}>
                  <Chip 
                    label={getDifficultyLabel(scenario.difficulty)}
                    color={getDifficultyColor(scenario.difficulty)}
                    size="small"
                    sx={{ fontWeight: 600 }}
                  />
                  <Chip 
                    icon={<AttachMoney />}
                    label={`Presupuesto: $${parseFloat(scenario.initialBudget).toLocaleString()}`}
                    size="small"
                    sx={{ 
                      background: 'rgba(255,255,255,0.2)',
                      color: 'white',
                      fontWeight: 600 
                    }}
                  />
                </Box>
              </Box>
            </Box>
          </Paper>

          {/* Timer */}
          <Paper elevation={3} sx={{ p: 3, mb: 4, borderRadius: 3 }}>
            <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
              <Box display="flex" alignItems="center" gap={2}>
                <Timer sx={{ fontSize: 32, color: isTimeWarning() ? '#f44336' : '#2196f3' }} />
                <Box>
                  <Typography variant="h5" fontWeight={700} color={isTimeWarning() ? 'error' : 'primary'}>
                    {formatTime(elapsedTime)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Tiempo límite: {scenario.timeLimitMinutes} minutos
                  </Typography>
                </Box>
              </Box>
              {isTimeWarning() && (
                <Chip 
                  label="¡Tiempo por agotarse!" 
                  color="error" 
                  icon={<Timer />}
                  sx={{ fontWeight: 700, animation: 'pulse 1.5s infinite' }}
                />
              )}
            </Box>
            <LinearProgress 
              variant="determinate" 
              value={getTimeProgress()}
              sx={{
                height: 8,
                borderRadius: 1,
                backgroundColor: 'rgba(0,0,0,0.1)',
                '& .MuiLinearProgress-bar': {
                  backgroundColor: isTimeWarning() ? '#f44336' : '#4caf50'
                }
              }}
            />
          </Paper>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          {/* Descripción del Escenario */}
          <Paper elevation={3} sx={{ p: 4, mb: 4, borderRadius: 3 }}>
            <Typography variant="h5" fontWeight={700} gutterBottom>
              Situación
            </Typography>
            <Divider sx={{ mb: 3 }} />
            <Typography 
              variant="body1" 
              paragraph
              sx={{ 
                fontSize: '1.1rem',
                lineHeight: 1.8,
                color: 'text.secondary'
              }}
            >
              {scenario.description}
            </Typography>
          </Paper>

          {/* Opciones de Decisión */}
          <Paper elevation={3} sx={{ p: 4, mb: 4, borderRadius: 3 }}>
            <Box display="flex" alignItems="center" gap={2} mb={3}>
              <TrendingUp sx={{ fontSize: 32, color: '#667eea' }} />
              <Typography variant="h5" fontWeight={700}>
                ¿Qué decisión tomarás?
              </Typography>
            </Box>
            <Divider sx={{ mb: 3 }} />
            
            <RadioGroup value={selectedDecision} onChange={(e) => setSelectedDecision(e.target.value)}>
              {scenario.decisions.map((decision, index) => (
                <Fade in timeout={800 + index * 200} key={decision.id}>
                  <Card
                    variant="outlined"
                    sx={{
                      mb: 2,
                      borderRadius: 2,
                      transition: 'all 0.3s ease',
                      borderWidth: selectedDecision === String(decision.id) ? 3 : 1,
                      borderColor: selectedDecision === String(decision.id) ? '#667eea' : 'divider',
                      '&:hover': {
                        transform: 'translateX(8px)',
                        boxShadow: 3,
                        borderColor: '#667eea'
                      }
                    }}
                  >
                    <CardContent>
                      <FormControlLabel
                        value={String(decision.id)}
                        control={<Radio />}
                        label={
                          <Box>
                            <Typography variant="h6" fontWeight={600}>
                              Opción {index + 1}
                            </Typography>
                            <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
                              {decision.text}
                            </Typography>
                          </Box>
                        }
                        sx={{ width: '100%', m: 0 }}
                      />
                    </CardContent>
                  </Card>
                </Fade>
              ))}
            </RadioGroup>
          </Paper>

          {/* Botones de Acción */}
          <Box display="flex" gap={2} justifyContent="center">
            <Button
              variant="outlined"
              size="large"
              onClick={() => navigate('/dashboard')}
              disabled={submitting}
              sx={{
                px: 4,
                py: 1.5,
                borderRadius: 2,
                fontWeight: 700,
                textTransform: 'none',
                borderWidth: 2,
                '&:hover': { borderWidth: 2 }
              }}
            >
              Cancelar
            </Button>
            
            <Button
              variant="contained"
              size="large"
              startIcon={submitting ? <CircularProgress size={20} color="inherit" /> : <PlayArrow />}
              onClick={handleSubmit}
              disabled={!selectedDecision || submitting}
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
                  transform: 'translateY(-2px)'
                },
                '&:disabled': {
                  background: 'linear-gradient(135deg, #cccccc 0%, #999999 100%)',
                }
              }}
            >
              {submitting ? 'Procesando...' : 'Ejecutar Decisión'}
            </Button>
          </Box>
        </Box>
      </Fade>
    </Container>
  );
};

export default RunSimulation;