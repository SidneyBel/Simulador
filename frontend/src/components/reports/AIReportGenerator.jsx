import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  CircularProgress,
  Alert,
  Paper,
  Divider,
  IconButton,
  Chip
} from '@mui/material';
import {
  Assessment,
  Close,
  Download,
  Psychology,
  TrendingUp,
  Star,
  Lightbulb
} from '@mui/icons-material';
import api from '../../services/api';
import ReactMarkdown from 'react-markdown';

const AIReportGenerator = ({ open, onClose, student }) => {
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  const generateReport = async () => {
    if (!student || !student.id) {
      setError('Estudiante no válido');
      return;
    }

    setLoading(true);
    setError('');
    setReport(null);

    try {
      const response = await api.post('/ollama/generate-report', {
        userId: student.id
      });

      setReport(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al generar el reporte');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!report) return;

    const content = `
REPORTE DE DESEMPEÑO - ${student.name}
========================================

Generado el: ${new Date().toLocaleString('es-ES')}

ESTADÍSTICAS
============
- Total de simulaciones: ${report.stats.total}
- Simulaciones completadas: ${report.stats.completed}
- Puntuación promedio: ${report.stats.avgScore}/100
- Últimas 5 puntuaciones: ${report.stats.recentScores.join(', ')}

ANÁLISIS DE IA
==============

${report.report}

========================================
Generado por Business Simulator con IA
    `;

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reporte_${student.name.replace(/\s+/g, '_')}_${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleClose = () => {
    setReport(null);
    setError('');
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
          borderRadius: 3,
          background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%)'
        }
      }}
    >
      <DialogTitle sx={{
        borderBottom: '2px solid',
        borderImage: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%) 1',
        pb: 2
      }}>
        <Box display="flex" alignItems="center" gap={2}>
          <Assessment sx={{ fontSize: 32, color: '#667eea' }} />
          <Box flex={1}>
            <Typography variant="h5" fontWeight={700}>
              Reporte de Desempeño con IA
            </Typography>
            {student && (
              <Typography variant="body2" color="text.secondary">
                Estudiante: {student.name}
              </Typography>
            )}
          </Box>
          <IconButton onClick={handleClose}>
            <Close />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ mt: 2 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {!loading && !report && (
          <Box textAlign="center" py={4}>
            <Psychology sx={{ fontSize: 80, color: '#667eea', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              Generar Análisis con Inteligencia Artificial
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              La IA analizará el desempeño del estudiante y generará un reporte
              detallado con fortalezas, áreas de mejora y recomendaciones personalizadas.
            </Typography>
            
            <Button
              variant="contained"
              size="large"
              startIcon={<Psychology />}
              onClick={generateReport}
              sx={{
                mt: 2,
                px: 4,
                py: 1.5,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                fontWeight: 700,
                borderRadius: 2
              }}
            >
              Generar Reporte
            </Button>
          </Box>
        )}

        {loading && (
          <Box textAlign="center" py={6}>
            <CircularProgress size={60} sx={{ mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              Analizando desempeño del estudiante...
            </Typography>
            <Typography variant="body2" color="text.secondary">
              La IA está procesando las simulaciones y generando el análisis.
              Esto puede tardar unos segundos.
            </Typography>
          </Box>
        )}

        {report && (
          <Box>
            {/* Estadísticas */}
            <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 2 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                📊 Estadísticas
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              <Box display="flex" gap={2} flexWrap="wrap">
                <Chip
                  icon={<Assessment />}
                  label={`${report.stats.total} Simulaciones`}
                  color="primary"
                />
                <Chip
                  icon={<Star />}
                  label={`${report.stats.completed} Completadas`}
                  color="success"
                />
                <Chip
                  icon={<TrendingUp />}
                  label={`Promedio: ${report.stats.avgScore}/100`}
                  color="info"
                />
              </Box>

              {report.stats.recentScores && report.stats.recentScores.length > 0 && (
                <Box mt={2}>
                  <Typography variant="caption" color="text.secondary">
                    Últimas puntuaciones:
                  </Typography>
                  <Box display="flex" gap={1} mt={1}>
                    {report.stats.recentScores.map((score, index) => (
                      <Chip
                        key={index}
                        label={score}
                        size="small"
                        color={
                          score >= 90 ? 'success' :
                          score >= 70 ? 'info' :
                          score >= 50 ? 'warning' : 'error'
                        }
                      />
                    ))}
                  </Box>
                </Box>
              )}
            </Paper>

            {/* Análisis de IA */}
            <Paper 
              elevation={2} 
              sx={{ 
                p: 3, 
                borderRadius: 2,
                background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%)',
                border: '2px solid rgba(102, 126, 234, 0.2)'
              }}
            >
              <Box display="flex" alignItems="center" gap={1} mb={2}>
                <Lightbulb sx={{ color: '#667eea', fontSize: 28 }} />
                <Typography variant="h6" fontWeight={700}>
                  Análisis con Inteligencia Artificial
                </Typography>
              </Box>
              
              <Divider sx={{ mb: 2 }} />

              <Box 
                sx={{
                  '& h1': { fontSize: '1.5rem', fontWeight: 700, mt: 2, mb: 1 },
                  '& h2': { fontSize: '1.25rem', fontWeight: 700, mt: 2, mb: 1 },
                  '& h3': { fontSize: '1.1rem', fontWeight: 600, mt: 2, mb: 1 },
                  '& p': { mb: 1.5, lineHeight: 1.7 },
                  '& ul': { pl: 3, mb: 2 },
                  '& li': { mb: 0.5 },
                  '& strong': { fontWeight: 700, color: '#667eea' },
                  '& code': { 
                    background: 'rgba(102, 126, 234, 0.1)', 
                    padding: '2px 6px', 
                    borderRadius: 1 
                  }
                }}
              >
                <ReactMarkdown>
                  {report.report}
                </ReactMarkdown>
              </Box>
            </Paper>

            {/* Nota pie de página */}
            <Box mt={3} p={2} sx={{ 
              background: 'rgba(0,0,0,0.03)', 
              borderRadius: 2,
              textAlign: 'center'
            }}>
              <Typography variant="caption" color="text.secondary">
                💡 Este reporte fue generado automáticamente con IA basándose en las simulaciones del estudiante.
                Utilízalo como guía para proporcionar feedback personalizado.
              </Typography>
            </Box>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 3, borderTop: '1px solid', borderColor: 'divider' }}>
        <Button onClick={handleClose} variant="outlined">
          Cerrar
        </Button>
        
        {report && (
          <>
            <Button
              startIcon={<Download />}
              onClick={handleDownload}
              variant="outlined"
            >
              Descargar TXT
            </Button>
            
            <Button
              startIcon={<Psychology />}
              onClick={generateReport}
              variant="contained"
              sx={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                fontWeight: 700
              }}
            >
              Regenerar
            </Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default AIReportGenerator;
