const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  generateScenario,
  improveDescription,
  generateDecisions,
  generateStudentReport,
  generateSimulationFeedback,
  checkHealth
} = require('../controllers/ollama.controller');
const { protect, authorize } = require('../middlewares/auth.middleware');
const { handleValidationErrors } = require('../middlewares/validate.middleware');

// Validadores
const generateScenarioValidator = [
  body('topic').trim().notEmpty().withMessage('El tema es requerido'),
  body('difficulty').optional().isIn(['EASY', 'MEDIUM', 'HARD']).withMessage('Dificultad inválida'),
  body('industry').optional().trim()
];

const improveDescriptionValidator = [
  body('description').trim().notEmpty().withMessage('La descripción es requerida'),
  body('feedback').optional().trim()
];

const generateDecisionsValidator = [
  body('scenarioContext').trim().notEmpty().withMessage('El contexto del escenario es requerido'),
  body('numOptions').optional().isInt({ min: 1, max: 5 }).withMessage('Número de opciones debe estar entre 1 y 5')
];

const generateReportValidator = [
  body('userId').isInt().withMessage('ID de usuario inválido')
];

const generateFeedbackValidator = [
  body('simulationId').isInt().withMessage('ID de simulación inválido')
];

// Todas las rutas requieren autenticación
router.use(protect);

// Verificar salud de Ollama (todos los usuarios)
router.get('/health', checkHealth);

// Rutas solo para TEACHER y ADMIN
router.post(
  '/generate-scenario',
  authorize('TEACHER', 'ADMIN'),
  generateScenarioValidator,
  handleValidationErrors,
  generateScenario
);

router.post(
  '/improve-description',
  authorize('TEACHER', 'ADMIN'),
  improveDescriptionValidator,
  handleValidationErrors,
  improveDescription
);

router.post(
  '/generate-decisions',
  authorize('TEACHER', 'ADMIN'),
  generateDecisionsValidator,
  handleValidationErrors,
  generateDecisions
);

router.post(
  '/generate-report',
  authorize('TEACHER', 'ADMIN'),
  generateReportValidator,
  handleValidationErrors,
  generateStudentReport
);

router.post(
  '/generate-feedback',
  authorize('TEACHER', 'ADMIN'),
  generateFeedbackValidator,
  handleValidationErrors,
  generateSimulationFeedback
);

module.exports = router;