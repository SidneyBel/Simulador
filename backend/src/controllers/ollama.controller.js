const ollamaService = require('../services/ollama.service');
const db = require('../models');

/**
 * @desc    Generar sugerencias para crear un escenario
 * @route   POST /api/ollama/generate-scenario
 * @access  Private/Teacher/Admin
 */
const generateScenario = async (req, res, next) => {
  try {
    const { topic, difficulty, industry } = req.body;

    if (!topic) {
      return res.status(400).json({
        success: false,
        message: 'El tema es requerido'
      });
    }

    const scenario = await ollamaService.generateScenarioSuggestions(
      topic,
      difficulty,
      industry
    );

    res.json({
      success: true,
      message: 'Escenario generado exitosamente',
      data: { scenario }
    });
  } catch (error) {
    console.error('Error en generateScenario:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error al generar el escenario'
    });
  }
};

/**
 * @desc    Mejorar descripción de un escenario
 * @route   POST /api/ollama/improve-description
 * @access  Private/Teacher/Admin
 */
const improveDescription = async (req, res, next) => {
  try {
    const { description, feedback } = req.body;

    if (!description) {
      return res.status(400).json({
        success: false,
        message: 'La descripción es requerida'
      });
    }

    const improvedDescription = await ollamaService.improveScenarioDescription(
      description,
      feedback
    );

    res.json({
      success: true,
      message: 'Descripción mejorada exitosamente',
      data: { improvedDescription }
    });
  } catch (error) {
    console.error('Error en improveDescription:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error al mejorar la descripción'
    });
  }
};

/**
 * @desc    Generar opciones de decisión para un escenario
 * @route   POST /api/ollama/generate-decisions
 * @access  Private/Teacher/Admin
 */
const generateDecisions = async (req, res, next) => {
  try {
    const { scenarioContext, numOptions } = req.body;

    if (!scenarioContext) {
      return res.status(400).json({
        success: false,
        message: 'El contexto del escenario es requerido'
      });
    }

    const decisions = await ollamaService.generateDecisionOptions(
      scenarioContext,
      numOptions || 3
    );

    res.json({
      success: true,
      message: 'Opciones de decisión generadas exitosamente',
      data: { decisions }
    });
  } catch (error) {
    console.error('Error en generateDecisions:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error al generar opciones de decisión'
    });
  }
};

/**
 * @desc    Generar reporte de desempeño de estudiante
 * @route   POST /api/ollama/generate-report
 * @access  Private/Teacher/Admin
 */
const generateStudentReport = async (req, res, next) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'El ID del usuario es requerido'
      });
    }

    // Obtener simulaciones del estudiante
    const simulations = await db.Simulation.findAll({
      where: { userId },
      attributes: ['score', 'status', 'createdAt'],
      order: [['createdAt', 'DESC']],
      limit: 10
    });

    if (simulations.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'El estudiante no tiene simulaciones registradas'
      });
    }

    // Calcular estadísticas
    const completed = simulations.filter(s => s.status === 'COMPLETED');
    const avgScore = completed.length > 0
      ? completed.reduce((sum, s) => sum + s.score, 0) / completed.length
      : 0;
    
    const recentScores = simulations
      .filter(s => s.status === 'COMPLETED')
      .slice(0, 5)
      .map(s => s.score);

    const reportData = {
      total: simulations.length,
      completed: completed.length,
      avgScore: avgScore.toFixed(1),
      recentScores
    };

    const report = await ollamaService.generateStudentReport(reportData);

    res.json({
      success: true,
      message: 'Reporte generado exitosamente',
      data: { report, stats: reportData }
    });
  } catch (error) {
    console.error('Error en generateStudentReport:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error al generar el reporte'
    });
  }
};

/**
 * @desc    Generar retroalimentación para una simulación específica
 * @route   POST /api/ollama/generate-feedback
 * @access  Private/Teacher/Admin
 */
const generateSimulationFeedback = async (req, res, next) => {
  try {
    const { simulationId } = req.body;

    if (!simulationId) {
      return res.status(400).json({
        success: false,
        message: 'El ID de la simulación es requerido'
      });
    }

    // Obtener simulación
    const simulation = await db.Simulation.findByPk(simulationId, {
      include: [
        {
          model: db.Scenario,
          as: 'scenario',
          attributes: ['title', 'initialBudget']
        }
      ]
    });

    if (!simulation) {
      return res.status(404).json({
        success: false,
        message: 'Simulación no encontrada'
      });
    }

    const feedbackData = {
      score: simulation.score,
      decisions: simulation.decisionsMade || [],
      scenarioTitle: simulation.scenario.title,
      finalBudget: parseFloat(simulation.finalBudget),
      initialBudget: parseFloat(simulation.scenario.initialBudget)
    };

    const feedback = await ollamaService.generateSimulationFeedback(feedbackData);

    // Opcionalmente, actualizar la simulación con el feedback generado
    await simulation.update({
      feedback: simulation.feedback 
        ? `${simulation.feedback}\n\n--- Análisis con IA ---\n${feedback}` 
        : feedback
    });

    res.json({
      success: true,
      message: 'Retroalimentación generada exitosamente',
      data: { feedback }
    });
  } catch (error) {
    console.error('Error en generateSimulationFeedback:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error al generar retroalimentación'
    });
  }
};

/**
 * @desc    Verificar estado de Ollama
 * @route   GET /api/ollama/health
 * @access  Private
 */
const checkHealth = async (req, res, next) => {
  try {
    const isHealthy = await ollamaService.checkHealth();

    res.json({
      success: true,
      data: {
        status: isHealthy ? 'online' : 'offline',
        model: process.env.OLLAMA_MODEL || 'llama3.2',
        host: process.env.OLLAMA_HOST || 'http://localhost:11434'
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al verificar estado de Ollama'
    });
  }
};

module.exports = {
  generateScenario,
  improveDescription,
  generateDecisions,
  generateStudentReport,
  generateSimulationFeedback,
  checkHealth
};