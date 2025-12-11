import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Typography,
  MenuItem,
  CircularProgress,
  Alert,
  Tabs,
  Tab,
  Chip,
  Divider,
  Paper,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  AutoAwesome,
  Psychology,
  Edit,
  ContentCopy,
  CheckCircle,
  Close,
  AttachMoney,
  Timer
} from '@mui/icons-material';
import api from '../../services/api';

const AIScenarioAssistant = ({ open, onClose, onApply }) => {
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  // Form data para generar escenario
  const [formData, setFormData] = useState({
    topic: '',
    difficulty: 'MEDIUM',
    industry: ''
  });

  // Form data para mejorar descripción
  const [improveData, setImproveData] = useState({
    description: '',
    feedback: ''
  });

  // Form data para generar decisiones
  const [decisionsData, setDecisionsData] = useState({
    scenarioContext: '',
    numOptions: 3
  });

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    setResult(null);
    setError('');
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleImproveChange = (e) => {
    setImproveData({
      ...improveData,
      [e.target.name]: e.target.value
    });
  };

  const handleDecisionsChange = (e) => {
    setDecisionsData({
      ...decisionsData,
      [e.target.name]: e.target.value
    });
  };

  const generateScenario = async () => {
    if (!formData.topic.trim()) {
      setError('Por favor ingresa un tema');
      return;
    }
    setLoading(true);
    setError('');
    
    try {
      const response = await api.post('/ollama/generate-scenario', formData);
      setResult(response.data.data.scenario);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al generar el escenario');
    } finally {
      setLoading(false);
    }
  };

  const improveDescription = async () => {
    if (!improveData.description.trim()) {
      setError('Por favor ingresa una descripción');
      return;
    }
    setLoading(true);
    setError('');
    
    try {
      const response = await api.post('/ollama/improve-description', improveData);
      setResult({ improvedDescription: response.data.data.improvedDescription });
    } catch (err) {
      setError(err.response?.data?.message || 'Error al mejorar la descripción');
    } finally {
      setLoading(false);
    }
  };

  const generateDecisions = async () => {
    if (!decisionsData.scenarioContext.trim()) {
      setError('Por favor ingresa el contexto del escenario');
      return;
    }
    setLoading(true);
    setError('');
    
    try {
      const response = await api.post('/ollama/generate-decisions', decisionsData);
      setResult({ decisions: response.data.data.decisions });
    } catch (err) {
      setError(err.response?.data?.message || 'Error al generar decisiones');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => {
    if (result) {
      onApply(result);
      handleClose();
    }
  };

  const handleCopy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Error al copiar:', err);
    }
  };

  const handleClose = () => {
    setFormData({ topic: '', difficulty: 'MEDIUM', industry: '' });
    setImproveData({ description: '', feedback: '' });
    setDecisionsData({ scenarioContext: '', numOptions: 3 });
    setResult(null);
    setError('');
    setTabValue(0);
    onClose();
  };

  return (
    <Dialog 
      open={open} 
      onClose={handleClose} 
      maxWidth="md" 
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 4,
          background: 'white', // ⬅️ Fondo SÓLIDO blanco
          boxShadow: '0 24px 48px rgba(0, 0, 0, 0.15)'
        }
      }}
      BackdropProps={{
        sx: {
          backgroundColor: 'rgba(0, 0, 0, 0.7)', // ⬅️ Fondo oscuro del overlay
          backdropFilter: 'blur(8px)'
        }
      }}
    >
      <DialogTitle 
        sx={{ 
          borderBottom: '3px solid transparent',
          backgroundImage: 'linear-gradient(white, white), linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          backgroundOrigin: 'border-box',
          backgroundClip: 'padding-box, border-box',
          pb: 2,
          pt: 3
        }}
      >
        <Box display="flex" alignItems="center" gap={2}>
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: 3,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 24px rgba(102, 126, 234, 0.4)'
            }}
          >
            <AutoAwesome sx={{ fontSize: 32, color: 'white' }} />
          </Box>
          <Box flex={1}>
            <Typography 
              variant="h5" 
              fontWeight={800}
              sx={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}
            >
              Asistente IA para Escenarios
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Usa inteligencia artificial para crear y mejorar escenarios
            </Typography>
          </Box>
          <IconButton 
            onClick={handleClose}
            sx={{
              '&:hover': {
                background: 'rgba(102, 126, 234, 0.1)'
              }
            }}
          >
            <Close />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ mt: 0, pt: 3, pb: 3 }}>
        <Tabs 
          value={tabValue} 
          onChange={handleTabChange}
          variant="fullWidth"
          sx={{ 
            mb: 3,
            '& .MuiTab-root': {
              fontWeight: 600,
              textTransform: 'none',
              fontSize: '0.95rem',
              py: 2
            },
            '& .Mui-selected': {
              background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.15) 0%, rgba(118, 75, 162, 0.15) 100%)',
              borderRadius: 2
            },
            '& .MuiTabs-indicator': {
              height: 3,
              borderRadius: 2,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
            }
          }}
        >
          <Tab 
            icon={<Psychology />} 
            label="Generar Escenario" 
            iconPosition="start"
          />
          <Tab 
            icon={<Edit />} 
            label="Mejorar Descripción" 
            iconPosition="start"
          />
          <Tab 
            icon={<AutoAwesome />} 
            label="Generar Decisiones" 
            iconPosition="start"
          />
        </Tabs>

        {error && (
          <Alert 
            severity="error" 
            sx={{ 
              mb: 2,
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'error.light'
            }} 
            onClose={() => setError('')}
          >
            {error}
          </Alert>
        )}

        {/* TAB 0: Generar Escenario Completo */}
        {tabValue === 0 && (
          <Box>
            <Alert 
              severity="info" 
              icon={<Psychology />}
              sx={{ mb: 3, borderRadius: 2 }}
            >
              Describe qué tipo de escenario deseas crear y la IA generará una propuesta completa.
            </Alert>
            
            <TextField
              fullWidth
              label="Tema del Escenario"
              name="topic"
              value={formData.topic}
              onChange={handleChange}
              placeholder="Ej: Expansión internacional de startup tecnológica"
              sx={{ 
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2
                }
              }}
              multiline
              rows={2}
              required
            />

            <TextField
              fullWidth
              select
              label="Nivel de Dificultad"
              name="difficulty"
              value={formData.difficulty}
              onChange={handleChange}
              sx={{ 
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2
                }
              }}
            >
              <MenuItem value="EASY">😊 Fácil</MenuItem>
              <MenuItem value="MEDIUM">😐 Medio</MenuItem>
              <MenuItem value="HARD">😰 Difícil</MenuItem>
            </TextField>

            <TextField
              fullWidth
              label="Industria (opcional)"
              name="industry"
              value={formData.industry}
              onChange={handleChange}
              placeholder="Ej: Tecnología, Retail, Manufactura"
              sx={{ 
                mb: 3,
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2
                }
              }}
            />

            <Button
              fullWidth
              variant="contained"
              onClick={generateScenario}
              disabled={loading || !formData.topic.trim()}
              startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <Psychology />}
              sx={{
                py: 1.8,
                borderRadius: 2,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                fontWeight: 700,
                fontSize: '1rem',
                textTransform: 'none',
                boxShadow: '0 4px 20px rgba(102, 126, 234, 0.4)',
                '&:hover': {
                  boxShadow: '0 8px 30px rgba(102, 126, 234, 0.6)',
                  transform: 'translateY(-2px)'
                },
                '&:disabled': {
                  background: '#ccc'
                }
              }}
            >
              {loading ? 'Generando Escenario...' : 'Generar Escenario Completo'}
            </Button>

            {result && result.title && (
              <Paper 
                elevation={3} 
                sx={{ 
                  mt: 3, 
                  p: 3, 
                  borderRadius: 3,
                  border: '2px solid',
                  borderColor: 'rgba(102, 126, 234, 0.3)',
                  background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%)'
                }}
              >
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Chip 
                    icon={<CheckCircle />}
                    label="Escenario Generado" 
                    color="success"
                    sx={{ fontWeight: 700 }}
                  />
                  <Tooltip title={copied ? '¡Copiado!' : 'Copiar todo'}>
                    <IconButton onClick={() => handleCopy(JSON.stringify(result, null, 2))}>
                      {copied ? <CheckCircle color="success" /> : <ContentCopy />}
                    </IconButton>
                  </Tooltip>
                </Box>
                
                <Divider sx={{ mb: 2 }} />
                
                <Typography variant="h6" fontWeight={700} gutterBottom color="primary">
                  📋 {result.title}
                </Typography>
                
                <Typography variant="body2" paragraph sx={{ mt: 2, lineHeight: 1.7, color: 'text.secondary' }}>
                  {result.description}
                </Typography>
                
                <Box display="flex" gap={1} mb={2} flexWrap="wrap">
                  <Chip 
                    icon={<AttachMoney />}
                    label={`Presupuesto: $${result.initialBudget?.toLocaleString()}`} 
                    color="primary" 
                    sx={{ fontWeight: 600 }}
                  />
                  <Chip 
                    icon={<Timer />}
                    label={`Tiempo: ${result.timeLimitMinutes} min`} 
                    color="secondary" 
                    sx={{ fontWeight: 600 }}
                  />
                  <Chip 
                    label={`${result.decisions?.length || 0} Decisiones`} 
                    sx={{ fontWeight: 600 }}
                  />
                </Box>
                
                {result.decisions && result.decisions.length > 0 && (
                  <Box mt={3}>
                    <Typography variant="subtitle2" fontWeight={700} gutterBottom color="primary">
                      💡 Opciones de Decisión Generadas:
                    </Typography>
                    {result.decisions.map((decision, index) => (
                      <Paper 
                        key={index} 
                        variant="outlined" 
                        sx={{ 
                          p: 2, 
                          mb: 1.5,
                          borderRadius: 2,
                          borderLeft: `4px solid ${decision.impact?.budget >= 0 ? '#4caf50' : '#f44336'}`,
                          '&:hover': {
                            boxShadow: 2
                          }
                        }}
                      >
                        <Typography variant="body2" fontWeight={600} gutterBottom>
                          {index + 1}. {decision.text}
                        </Typography>
                        <Box display="flex" gap={1} mt={1}>
                          <Chip 
                            label={`${decision.impact?.budget >= 0 ? '+' : ''}$${decision.impact?.budget}`} 
                            size="small" 
                            color={decision.impact?.budget >= 0 ? 'success' : 'error'}
                            sx={{ fontWeight: 600 }}
                          />
                          <Chip 
                            label={`${decision.impact?.score} pts`} 
                            size="small" 
                            color="info"
                            sx={{ fontWeight: 600 }}
                          />
                        </Box>
                        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                          💬 {decision.impact?.feedback}
                        </Typography>
                      </Paper>
                    ))}
                  </Box>
                )}
              </Paper>
            )}
          </Box>
        )}

        {/* TAB 1: Mejorar Descripción */}
        {tabValue === 1 && (
          <Box>
            <Alert 
              severity="info" 
              icon={<Edit />}
              sx={{ mb: 3, borderRadius: 2 }}
            >
              Ingresa una descripción y la IA la mejorará haciéndola más clara y atractiva.
            </Alert>
            
            <TextField
              fullWidth
              label="Descripción Actual"
              name="description"
              value={improveData.description}
              onChange={handleImproveChange}
              multiline
              rows={4}
              sx={{ 
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2
                }
              }}
              required
            />

            <TextField
              fullWidth
              label="Feedback adicional (opcional)"
              name="feedback"
              value={improveData.feedback}
              onChange={handleImproveChange}
              placeholder="Ej: Hazla más concisa, enfócate en el dilema principal"
              multiline
              rows={2}
              sx={{ 
                mb: 3,
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2
                }
              }}
            />

            <Button
              fullWidth
              variant="contained"
              onClick={improveDescription}
              disabled={loading || !improveData.description.trim()}
              startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <Edit />}
              sx={{
                py: 1.8,
                borderRadius: 2,
                background: 'linear-gradient(135deg, #f5576c 0%, #f093fb 100%)',
                fontWeight: 700,
                fontSize: '1rem',
                textTransform: 'none',
                boxShadow: '0 4px 20px rgba(245, 87, 108, 0.4)',
                '&:hover': {
                  boxShadow: '0 8px 30px rgba(245, 87, 108, 0.6)',
                  transform: 'translateY(-2px)'
                },
                '&:disabled': {
                  background: '#ccc'
                }
              }}
            >
              {loading ? 'Mejorando Descripción...' : 'Mejorar Descripción'}
            </Button>

            {result && result.improvedDescription && (
              <Paper 
                elevation={3} 
                sx={{ 
                  mt: 3, 
                  p: 3, 
                  borderRadius: 3,
                  border: '2px solid',
                  borderColor: 'rgba(245, 87, 108, 0.3)',
                  background: 'linear-gradient(135deg, rgba(245, 87, 108, 0.05) 0%, rgba(240, 147, 251, 0.05) 100%)'
                }}
              >
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Chip 
                    icon={<CheckCircle />}
                    label="Descripción Mejorada" 
                    sx={{ 
                      fontWeight: 700,
                      background: 'linear-gradient(135deg, #f5576c 0%, #f093fb 100%)',
                      color: 'white'
                    }}
                  />
                  <Tooltip title={copied ? '¡Copiado!' : 'Copiar'}>
                    <IconButton onClick={() => handleCopy(result.improvedDescription)}>
                      {copied ? <CheckCircle color="success" /> : <ContentCopy />}
                    </IconButton>
                  </Tooltip>
                </Box>
                <Divider sx={{ mb: 2 }} />
                <Typography variant="body2" sx={{ whiteSpace: 'pre-line', lineHeight: 1.7 }}>
                  {result.improvedDescription}
                </Typography>
              </Paper>
            )}
          </Box>
        )}

        {/* TAB 2: Generar Decisiones */}
        {tabValue === 2 && (
          <Box>
            <Alert 
              severity="info" 
              icon={<AutoAwesome />}
              sx={{ mb: 3, borderRadius: 2 }}
            >
              Describe el contexto de tu escenario y la IA generará opciones de decisión realistas.
            </Alert>
            
            <TextField
              fullWidth
              label="Contexto del Escenario"
              name="scenarioContext"
              value={decisionsData.scenarioContext}
              onChange={handleDecisionsChange}
              multiline
              rows={4}
              placeholder="Describe la situación empresarial que enfrentan los estudiantes..."
              sx={{ 
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2
                }
              }}
              required
            />

            <TextField
              fullWidth
              select
              label="Número de Opciones"
              name="numOptions"
              value={decisionsData.numOptions}
              onChange={handleDecisionsChange}
              sx={{ 
                mb: 3,
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2
                }
              }}
            >
              <MenuItem value={2}>2 opciones</MenuItem>
              <MenuItem value={3}>3 opciones</MenuItem>
              <MenuItem value={4}>4 opciones</MenuItem>
              <MenuItem value={5}>5 opciones</MenuItem>
            </TextField>

            <Button
              fullWidth
              variant="contained"
              onClick={generateDecisions}
              disabled={loading || !decisionsData.scenarioContext.trim()}
              startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <AutoAwesome />}
              sx={{
                py: 1.8,
                borderRadius: 2,
                background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                fontWeight: 700,
                fontSize: '1rem',
                textTransform: 'none',
                boxShadow: '0 4px 20px rgba(79, 172, 254, 0.4)',
                '&:hover': {
                  boxShadow: '0 8px 30px rgba(79, 172, 254, 0.6)',
                  transform: 'translateY(-2px)'
                },
                '&:disabled': {
                  background: '#ccc'
                }
              }}
            >
              {loading ? 'Generando Decisiones...' : 'Generar Opciones de Decisión'}
            </Button>

            {result && result.decisions && (
              <Paper 
                elevation={3} 
                sx={{ 
                  mt: 3, 
                  p: 3, 
                  borderRadius: 3,
                  border: '2px solid',
                  borderColor: 'rgba(79, 172, 254, 0.3)',
                  background: 'linear-gradient(135deg, rgba(79, 172, 254, 0.05) 0%, rgba(0, 242, 254, 0.05) 100%)'
                }}
              >
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Chip 
                    icon={<CheckCircle />}
                    label="Decisiones Generadas" 
                    sx={{ 
                      fontWeight: 700,
                      background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                      color: 'white'
                    }}
                  />
                  <Chip 
                    label={`${result.decisions.length} opciones`} 
                    color="primary"
                    sx={{ fontWeight: 700 }}
                  />
                </Box>
                <Divider sx={{ mb: 2 }} />
                
                {result.decisions.map((decision, index) => (
                  <Paper 
                    key={index} 
                    variant="outlined" 
                    sx={{ 
                      p: 2.5, 
                      mb: 2,
                      borderRadius: 2,
                      borderLeft: `4px solid ${decision.impact?.budget >= 0 ? '#4caf50' : '#f44336'}`,
                      '&:hover': {
                        boxShadow: 2
                      }
                    }}
                  >
                    <Typography variant="subtitle2" fontWeight={700} gutterBottom color="primary">
                      Opción {index + 1}
                    </Typography>
                    <Typography variant="body2" paragraph sx={{ lineHeight: 1.6 }}>
                      {decision.text}
                    </Typography>
                    <Box display="flex" gap={1} mb={1.5}>
                      <Chip 
                        label={`Impacto: ${decision.impact?.budget >= 0 ? '+' : ''}$${decision.impact?.budget}`} 
                        size="small"
                        color={decision.impact?.budget >= 0 ? 'success' : 'error'}
                        sx={{ fontWeight: 600 }}
                      />
                      <Chip 
                        label={`Puntos: ${decision.impact?.score}`} 
                        size="small"
                        color="info"
                        sx={{ fontWeight: 600 }}
                      />
                    </Box>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                      💡 {decision.impact?.feedback}
                    </Typography>
                  </Paper>
                ))}
              </Paper>
            )}
          </Box>
        )}
      </DialogContent>

      <DialogActions 
        sx={{ 
          p: 3, 
          pt: 2,
          borderTop: '2px solid',
          borderColor: 'divider',
          background: 'rgba(0, 0, 0, 0.02)'
        }}
      >
        <Button 
          onClick={handleClose} 
          variant="outlined"
          sx={{
            borderRadius: 2,
            px: 3,
            py: 1,
            fontWeight: 600,
            textTransform: 'none',
            borderWidth: 2,
            '&:hover': {
              borderWidth: 2
            }
          }}
        >
          Cerrar
        </Button>
        {result && (
          <Button 
            onClick={handleApply} 
            variant="contained"
            sx={{
              borderRadius: 2,
              px: 3,
              py: 1,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              fontWeight: 700,
              textTransform: 'none',
              boxShadow: '0 4px 20px rgba(102, 126, 234, 0.4)',
              '&:hover': {
                boxShadow: '0 8px 30px rgba(102, 126, 234, 0.6)',
                transform: 'translateY(-2px)'
              }
            }}
          >
            Aplicar al Escenario
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default AIScenarioAssistant;