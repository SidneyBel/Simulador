import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  MenuItem,
  IconButton,
  Card,
  CardContent,
  Alert,
  Divider,
  Chip,
  Fade,
  Grid,
  Tooltip
} from '@mui/material';
import { 
  Add, 
  Delete, 
  School, 
  AttachMoney, 
  Timer, 
  TrendingUp,
  Save,
  ArrowBack,
  AutoAwesome
} from '@mui/icons-material';
import { scenarioService } from '../../services/scenarioService';
import AIScenarioAssistant from './AIScenarioAssistant';

const CreateScenario = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    difficulty: 'MEDIUM',
    initialBudget: 100000,
    timeLimitMinutes: 30,
    decisions: [
      { id: 1, text: '', impact: { budget: 0, score: 0, feedback: '' } }
    ]
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiAssistantOpen, setAiAssistantOpen] = useState(false);
  const [showAiSuggestion, setShowAiSuggestion] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleDecisionChange = (index, field, value) => {
    const newDecisions = [...formData.decisions];
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      newDecisions[index][parent][child] = value;
    } else {
      newDecisions[index][field] = value;
    }
    setFormData({ ...formData, decisions: newDecisions });
  };

  const addDecision = () => {
    setFormData({
      ...formData,
      decisions: [
        ...formData.decisions,
        { 
          id: formData.decisions.length + 1, 
          text: '', 
          impact: { budget: 0, score: 0, feedback: '' } 
        }
      ]
    });
  };

  const removeDecision = (index) => {
    if (formData.decisions.length === 1) {
      alert('Debe haber al menos una decisión');
      return;
    }
    const newDecisions = formData.decisions.filter((_, i) => i !== index);
    setFormData({ ...formData, decisions: newDecisions });
  };

  // 🤖 NUEVA FUNCIÓN: Aplicar sugerencias de IA
  const handleApplyAI = (aiResult) => {
    if (aiResult.title) {
      // Escenario completo generado
      setFormData({
        title: aiResult.title,
        description: aiResult.description,
        difficulty: formData.difficulty,
        initialBudget: aiResult.initialBudget || formData.initialBudget,
        timeLimitMinutes: aiResult.timeLimitMinutes || formData.timeLimitMinutes,
        decisions: aiResult.decisions 
          ? aiResult.decisions.map((d, i) => ({
              id: i + 1,
              text: d.text,
              impact: d.impact
            }))
          : formData.decisions
      });
      setShowAiSuggestion(true);
      setTimeout(() => setShowAiSuggestion(false), 5000);
    } else if (aiResult.improvedDescription) {
      // Solo descripción mejorada
      setFormData({
        ...formData,
        description: aiResult.improvedDescription
      });
      setShowAiSuggestion(true);
      setTimeout(() => setShowAiSuggestion(false), 5000);
    } else if (aiResult.decisions) {
      // Solo decisiones generadas
      setFormData({
        ...formData,
        decisions: aiResult.decisions.map((d, i) => ({
          id: i + 1,
          text: d.text,
          impact: d.impact
        }))
      });
      setShowAiSuggestion(true);
      setTimeout(() => setShowAiSuggestion(false), 5000);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await scenarioService.create(formData);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Error al crear el escenario');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        py: 4
      }}
    >
      <Container maxWidth="lg">
        {/* Header */}
        <Fade in timeout={600}>
          <Box sx={{ mb: 4 }}>
            <Button
              startIcon={<ArrowBack />}
              onClick={() => navigate('/dashboard')}
              sx={{
                color: 'white',
                fontWeight: 600,
                mb: 2,
                '&:hover': { background: 'rgba(255,255,255,0.1)' }
              }}
            >
              Volver al Dashboard
            </Button>
            
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box
                  sx={{
                    width: 70,
                    height: 70,
                    borderRadius: 3,
                    background: 'rgba(255, 255, 255, 0.25)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backdropFilter: 'blur(10px)',
                    border: '3px solid rgba(255, 255, 255, 0.3)'
                  }}
                >
                  <School sx={{ fontSize: 40, color: 'white' }} />
                </Box>
                <Box>
                  <Typography
                    variant="h3"
                    sx={{
                      fontWeight: 900,
                      color: 'white',
                      textShadow: '0 2px 10px rgba(0,0,0,0.2)'
                    }}
                  >
                    Crear Nuevo Escenario
                  </Typography>
                  <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                    Diseña un escenario de simulación empresarial
                  </Typography>
                </Box>
              </Box>

              {/* 🤖 BOTÓN ASISTENTE IA */}
              <Tooltip title="Usa IA para generar o mejorar el escenario">
                <Button
                  variant="contained"
                  startIcon={<AutoAwesome />}
                  onClick={() => setAiAssistantOpen(true)}
                  sx={{
                    background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                    fontWeight: 700,
                    px: 3,
                    py: 1.5,
                    borderRadius: 3,
                    boxShadow: '0 8px 32px rgba(240, 147, 251, 0.4)',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: '0 12px 40px rgba(240, 147, 251, 0.6)',
                    }
                  }}
                >
                  Asistente IA
                </Button>
              </Tooltip>
            </Box>
          </Box>
        </Fade>

        {/* 🤖 Alert de IA aplicada */}
        {showAiSuggestion && (
          <Fade in timeout={400}>
            <Alert 
              severity="success" 
              icon={<AutoAwesome />}
              sx={{ 
                mb: 3,
                borderRadius: 3,
                border: '2px solid rgba(76, 175, 80, 0.5)'
              }}
            >
              ✨ Sugerencias de IA aplicadas exitosamente
            </Alert>
          </Fade>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 3 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          {/* Información Básica */}
          <Fade in timeout={1000}>
            <Paper
              sx={{
                p: 4,
                mb: 3,
                borderRadius: 4,
                background: 'rgba(255, 255, 255, 0.98)',
                backdropFilter: 'blur(20px)',
                boxShadow: '0 12px 40px rgba(0, 0, 0, 0.15)',
                border: '2px solid rgba(255,255,255,0.5)'
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                <School sx={{ color: '#667eea', fontSize: 32 }} />
                <Typography variant="h5" fontWeight={800}>
                  1. Información Básica
                </Typography>
              </Box>

              <TextField
                fullWidth
                label="Título del Escenario"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                placeholder="Ej: Expansión Internacional de Empresa Tecnológica"
                sx={{ 
                  mb: 3,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2
                  }
                }}
              />

              <TextField
                fullWidth
                label="Descripción del Escenario"
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                multiline
                rows={4}
                placeholder="Describe el contexto y la situación empresarial..."
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2
                  }
                }}
              />
            </Paper>
          </Fade>

          {/* Configuración */}
          <Fade in timeout={1200}>
            <Paper
              sx={{
                p: 4,
                mb: 3,
                borderRadius: 4,
                background: 'rgba(255, 255, 255, 0.98)',
                backdropFilter: 'blur(20px)',
                boxShadow: '0 12px 40px rgba(0, 0, 0, 0.15)',
                border: '2px solid rgba(255,255,255,0.5)'
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                <TrendingUp sx={{ color: '#f5576c', fontSize: 32 }} />
                <Typography variant="h5" fontWeight={800}>
                  2. Configuración del Escenario
                </Typography>
              </Box>

              <Grid container spacing={3}>
                <Grid item xs={12} md={4}>
                  <TextField
                    select
                    fullWidth
                    label="Nivel de Dificultad"
                    name="difficulty"
                    value={formData.difficulty}
                    onChange={handleChange}
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                  >
                    <MenuItem value="EASY">Fácil</MenuItem>
                    <MenuItem value="MEDIUM">Medio</MenuItem>
                    <MenuItem value="HARD">Difícil</MenuItem>
                  </TextField>
                </Grid>

                <Grid item xs={12} md={4}>
                  <TextField
                    type="number"
                    fullWidth
                    label="Presupuesto Inicial"
                    name="initialBudget"
                    value={formData.initialBudget}
                    onChange={handleChange}
                    required
                    InputProps={{
                      startAdornment: <AttachMoney sx={{ color: 'text.secondary', mr: 1 }} />
                    }}
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                  />
                </Grid>

                <Grid item xs={12} md={4}>
                  <TextField
                    type="number"
                    fullWidth
                    label="Tiempo Límite (minutos)"
                    name="timeLimitMinutes"
                    value={formData.timeLimitMinutes}
                    onChange={handleChange}
                    required
                    InputProps={{
                      startAdornment: <Timer sx={{ color: 'text.secondary', mr: 1 }} />
                    }}
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                  />
                </Grid>
              </Grid>
            </Paper>
          </Fade>

          {/* Decisiones */}
          <Fade in timeout={1400}>
            <Paper
              sx={{
                p: 4,
                mb: 3,
                borderRadius: 4,
                background: 'rgba(255, 255, 255, 0.98)',
                backdropFilter: 'blur(20px)',
                boxShadow: '0 12px 40px rgba(0, 0, 0, 0.15)',
                border: '2px solid rgba(255,255,255,0.5)'
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <TrendingUp sx={{ color: '#4facfe', fontSize: 32 }} />
                  <Typography variant="h5" fontWeight={800}>
                    3. Opciones de Decisión
                  </Typography>
                </Box>
                <Chip
                  label={`${formData.decisions.length} decisiones`}
                  color="primary"
                  sx={{ fontWeight: 700 }}
                />
              </Box>

              {formData.decisions.map((decision, index) => (
                <Card
                  key={index}
                  sx={{
                    mb: 3,
                    borderRadius: 3,
                    border: '2px solid',
                    borderColor: index % 2 === 0 ? 'rgba(102, 126, 234, 0.3)' : 'rgba(245, 87, 108, 0.3)',
                    background: index % 2 === 0 
                      ? 'linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%)'
                      : 'linear-gradient(135deg, rgba(245, 87, 108, 0.05) 0%, rgba(240, 147, 251, 0.05) 100%)'
                  }}
                >
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Chip
                        label={`Decisión ${index + 1}`}
                        color="primary"
                        sx={{ fontWeight: 700 }}
                      />
                      <IconButton
                        color="error"
                        onClick={() => removeDecision(index)}
                        disabled={formData.decisions.length === 1}
                      >
                        <Delete />
                      </IconButton>
                    </Box>

                    <TextField
                      fullWidth
                      label="Texto de la Decisión"
                      value={decision.text}
                      onChange={(e) => handleDecisionChange(index, 'text', e.target.value)}
                      required
                      placeholder="Ej: Invertir en I+D de nuevos productos"
                      sx={{ mb: 2, '& .MuiOutlinedInput-root': { borderRadius: 2, background: 'white' } }}
                    />

                    <Divider sx={{ my: 2 }}>
                      <Chip label="Impacto de la Decisión" size="small" />
                    </Divider>

                    <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                      <TextField
                        type="number"
                        label="Impacto en Presupuesto"
                        value={decision.impact.budget}
                        onChange={(e) => handleDecisionChange(index, 'impact.budget', parseFloat(e.target.value))}
                        required
                        fullWidth
                        helperText="Negativo = gasto, Positivo = ingreso"
                        InputProps={{
                          startAdornment: <AttachMoney sx={{ color: 'text.secondary', mr: 1 }} />
                        }}
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, background: 'white' } }}
                      />

                      <TextField
                        type="number"
                        label="Puntos"
                        value={decision.impact.score}
                        onChange={(e) => handleDecisionChange(index, 'impact.score', parseInt(e.target.value))}
                        required
                        fullWidth
                        helperText="0-100 puntos"
                        InputProps={{
                          startAdornment: <TrendingUp sx={{ color: 'text.secondary', mr: 1 }} />
                        }}
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, background: 'white' } }}
                      />
                    </Box>

                    <TextField
                      fullWidth
                      label="Retroalimentación"
                      value={decision.impact.feedback}
                      onChange={(e) => handleDecisionChange(index, 'impact.feedback', e.target.value)}
                      required
                      multiline
                      rows={2}
                      placeholder="Explica por qué esta decisión tuvo este resultado..."
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, background: 'white' } }}
                    />
                  </CardContent>
                </Card>
              ))}

              <Button
                variant="outlined"
                startIcon={<Add />}
                onClick={addDecision}
                fullWidth
                sx={{
                  py: 1.5,
                  borderRadius: 2,
                  borderWidth: 2,
                  fontWeight: 700
                }}
              >
                Agregar Nueva Decisión
              </Button>
            </Paper>
          </Fade>

          {/* Botones de Acción */}
          <Fade in timeout={1600}>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                type="submit"
                variant="contained"
                fullWidth
                disabled={loading}
                startIcon={<Save />}
                sx={{
                  py: 1.8,
                  borderRadius: 3,
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  fontWeight: 700,
                  fontSize: '1.1rem'
                }}
              >
                {loading ? 'Creando Escenario...' : 'Crear Escenario'}
              </Button>

              <Button
                variant="outlined"
                fullWidth
                onClick={() => navigate('/dashboard')}
                sx={{ py: 1.8, borderRadius: 3, fontWeight: 700, fontSize: '1.1rem' }}
              >
                Cancelar
              </Button>
            </Box>
          </Fade>
        </Box>

        {/* 🤖 MODAL ASISTENTE IA */}
        <AIScenarioAssistant
          open={aiAssistantOpen}
          onClose={() => setAiAssistantOpen(false)}
          onApply={handleApplyAI}
        />
      </Container>
    </Box>
  );
};

export default CreateScenario;