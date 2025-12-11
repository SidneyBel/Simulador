import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import {
  Add,
  Delete,
  Save,
  ArrowBack,
  Preview,
  Publish
} from '@mui/icons-material';
import { scenarioService } from '../services/scenarioService';

const ScenarioEditor = () => {
  const { scenarioId } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    difficulty: 'MEDIUM',
    initialBudget: 100000,
    timeLimitMinutes: 30,
    decisions: [
      { id: 1, text: '', impact: { budget: 0, score: 0, feedback: '' } }
    ],
    isActive: false
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [publishDialog, setPublishDialog] = useState(false);

  useEffect(() => {
    if (scenarioId) {
      loadScenario();
    }
  }, [scenarioId]);

  const loadScenario = async () => {
    try {
      const res = await scenarioService.getById(scenarioId);
      setFormData(res.data.scenario);
    } catch (error) {
      console.error('Error cargando escenario:', error);
      setError('Error al cargar el escenario');
    }
  };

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

  const handleSaveDraft = async () => {
    setError('');
    setLoading(true);
    try {
      const dataToSave = { ...formData, isActive: false };
      if (scenarioId) {
        await scenarioService.update(scenarioId, dataToSave);
      } else {
        await scenarioService.create(dataToSave);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Error al guardar el borrador');
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async () => {
    setError('');
    setLoading(true);
    try {
      const dataToSave = { ...formData, isActive: true };
      if (scenarioId) {
        await scenarioService.update(scenarioId, dataToSave);
      } else {
        const res = await scenarioService.create(dataToSave);
        // Si es nuevo, también publicarlo
        await scenarioService.update(res.data.scenario.id, { isActive: true });
      }
      setPublishDialog(false);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Error al publicar el escenario');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Button
        startIcon={<ArrowBack />}
        onClick={() => navigate('/dashboard')}
        sx={{ mb: 3 }}
      >
        Volver al Dashboard
      </Button>

      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom>
          {scenarioId ? 'Editar Escenario' : 'Crear Nuevo Escenario'}
        </Typography>
        
        {formData.isActive && (
          <Chip 
            label="Publicado" 
            color="success" 
            sx={{ mb: 2 }} 
          />
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {/* Información Básica */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" gutterBottom>
            Información Básica
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Título del Escenario"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Descripción"
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                select
                label="Dificultad"
                name="difficulty"
                value={formData.difficulty}
                onChange={handleChange}
              >
                <MenuItem value="EASY">Fácil</MenuItem>
                <MenuItem value="MEDIUM">Medio</MenuItem>
                <MenuItem value="HARD">Difícil</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                type="number"
                label="Presupuesto Inicial"
                name="initialBudget"
                value={formData.initialBudget}
                onChange={handleChange}
                required
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                type="number"
                label="Tiempo Límite (minutos)"
                name="timeLimitMinutes"
                value={formData.timeLimitMinutes}
                onChange={handleChange}
                required
              />
            </Grid>
          </Grid>
        </Box>

        <Divider sx={{ my: 3 }} />

        {/* Decisiones */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" gutterBottom>
            Opciones de Decisión
          </Typography>
          {formData.decisions.map((decision, index) => (
            <Card key={index} sx={{ mb: 2 }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                  <Typography variant="subtitle1">
                    Decisión {index + 1}
                  </Typography>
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
                  label="Texto de la decisión"
                  value={decision.text}
                  onChange={(e) => handleDecisionChange(index, 'text', e.target.value)}
                  required
                  sx={{ mb: 2 }}
                />
                <Grid container spacing={2}>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      type="number"
                      label="Impacto en Presupuesto"
                      value={decision.impact.budget}
                      onChange={(e) =>
                        handleDecisionChange(index, 'impact.budget', parseFloat(e.target.value))
                      }
                      required
                      helperText="Negativo = gasto"
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      type="number"
                      label="Puntos (0-100)"
                      value={decision.impact.score}
                      onChange={(e) =>
                        handleDecisionChange(index, 'impact.score', parseInt(e.target.value))
                      }
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={12}>
                    <TextField
                      fullWidth
                      multiline
                      rows={2}
                      label="Feedback"
                      value={decision.impact.feedback}
                      onChange={(e) =>
                        handleDecisionChange(index, 'impact.feedback', e.target.value)
                      }
                      required
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          ))}
          <Button
            startIcon={<Add />}
            onClick={addDecision}
            variant="outlined"
            fullWidth
          >
            Agregar Nueva Decisión
          </Button>
        </Box>

        {/* Botones de Acción */}
        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
          <Button
            variant="outlined"
            onClick={() => navigate('/dashboard')}
          >
            Cancelar
          </Button>
          <Button
            variant="contained"
            startIcon={<Save />}
            onClick={handleSaveDraft}
            disabled={loading}
            color="info"
          >
            {loading ? 'Guardando...' : 'Guardar Borrador'}
          </Button>
          <Button
            variant="contained"
            startIcon={<Publish />}
            onClick={() => setPublishDialog(true)}
            disabled={loading}
            color="success"
          >
            Publicar
          </Button>
        </Box>
      </Paper>

      {/* Diálogo de Confirmación de Publicación */}
      <Dialog open={publishDialog} onClose={() => setPublishDialog(false)}>
        <DialogTitle>Confirmar Publicación</DialogTitle>
        <DialogContent>
          <Typography>
            ¿Estás seguro de que deseas publicar este escenario? 
            Los estudiantes podrán verlo y realizar simulaciones.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPublishDialog(false)}>
            Cancelar
          </Button>
          <Button onClick={handlePublish} variant="contained" color="success">
            Publicar
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ScenarioEditor;