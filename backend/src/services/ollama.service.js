/**
 * Servicio para interactuar con Ollama
 */
class OllamaService {
  constructor() {
    this.host = process.env.OLLAMA_HOST || 'http://localhost:11434';
    this.model = process.env.OLLAMA_MODEL || 'llama3.2';
  }

  /**
   * Generar texto con Ollama
   */
  async generate(prompt, systemPrompt = '') {
    try {
      const response = await fetch(`${this.host}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: this.model,
          prompt: systemPrompt ? `${systemPrompt}\n\n${prompt}` : prompt,
          stream: false,
        }),
      });

      if (!response.ok) {
        throw new Error(`Ollama error: ${response.statusText}`);
      }

      const data = await response.json();
      return data.response;
    } catch (error) {
      console.error('Error al generar con Ollama:', error);
      throw error;
    }
  }

  /**
   * Generar sugerencias para crear un escenario empresarial
   */
  async generateScenarioSuggestions(topic, difficulty = 'MEDIUM', industry = '') {
    const systemPrompt = `Eres un experto en educación empresarial y diseño de simulaciones de negocios. 
Tu tarea es ayudar a profesores a crear escenarios realistas y educativos para entrenar la toma de decisiones empresariales.`;

    const prompt = `Genera un escenario de simulación empresarial con las siguientes características:

Tema: ${topic}
Dificultad: ${difficulty}
Industria: ${industry || 'General'}

Por favor, proporciona:

1. **Título atractivo** (máximo 100 caracteres)

2. **Descripción del escenario** (200-300 palabras): Explica el contexto empresarial, el desafío que enfrenta la empresa, y la situación actual. Debe ser realista y educativo.

3. **Presupuesto inicial sugerido** (en dólares): Un monto razonable según el contexto

4. **Tiempo límite sugerido** (en minutos): Entre 15-45 minutos según dificultad

5. **Tres opciones de decisión** con:
   - Texto de la decisión (descripción clara de la acción)
   - Impacto en presupuesto (positivo o negativo)
   - Puntuación (0-100, donde 100 es la mejor decisión)
   - Retroalimentación educativa (explicación del resultado)

Formato: JSON válido con esta estructura:
{
  "title": "...",
  "description": "...",
  "initialBudget": número,
  "timeLimitMinutes": número,
  "decisions": [
    {
      "text": "...",
      "impact": {
        "budget": número (positivo o negativo),
        "score": número (0-100),
        "feedback": "..."
      }
    }
  ]
}

IMPORTANTE: Responde SOLO con el JSON, sin texto adicional antes o después.`;

    try {
      const response = await this.generate(prompt, systemPrompt);
      
      // Limpiar respuesta para extraer solo JSON
      let jsonStr = response.trim();
      
      // Remover markdown si existe
      jsonStr = jsonStr.replace(/```json\n?/g, '').replace(/```\n?/g, '');
      
      // Buscar el JSON entre llaves
      const jsonMatch = jsonStr.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        jsonStr = jsonMatch[0];
      }
      
      const scenario = JSON.parse(jsonStr);
      
      // Validar estructura
      if (!scenario.title || !scenario.description || !scenario.decisions) {
        throw new Error('Respuesta de Ollama con formato inválido');
      }

      return scenario;
    } catch (error) {
      console.error('Error al generar escenario:', error);
      throw new Error('No se pudo generar el escenario. Por favor, intenta de nuevo.');
    }
  }

  /**
   * Mejorar descripción de escenario existente
   */
  async improveScenarioDescription(currentDescription, feedback = '') {
    const systemPrompt = `Eres un experto en redacción educativa y diseño de escenarios empresariales.
Tu tarea es mejorar descripciones de escenarios para hacerlas más claras, atractivas y educativas.`;

    const prompt = `Mejora la siguiente descripción de escenario empresarial:

DESCRIPCIÓN ACTUAL:
${currentDescription}

${feedback ? `FEEDBACK DEL PROFESOR:\n${feedback}\n` : ''}

Por favor:
1. Hazla más clara y profesional
2. Asegúrate de que establezca el contexto empresarial
3. Que presente el desafío de forma atractiva
4. Que motive al estudiante a tomar decisiones
5. Mantén un tono educativo pero interesante
6. Longitud objetivo: 200-300 palabras

Responde SOLO con la descripción mejorada, sin introducción ni comentarios adicionales.`;

    return await this.generate(prompt, systemPrompt);
  }

  /**
   * Generar análisis y reporte de desempeño de estudiantes
   */
  async generateStudentReport(simulationsData) {
    const systemPrompt = `Eres un analista educativo experto en evaluar el desempeño de estudiantes en simulaciones empresariales.
Tu tarea es generar reportes claros, constructivos y orientados a la mejora.`;

    const avgScore = simulationsData.avgScore || 0;
    const totalSims = simulationsData.total || 0;
    const completed = simulationsData.completed || 0;
    const recentScores = simulationsData.recentScores || [];

    const prompt = `Genera un análisis detallado del desempeño de un estudiante basado en estos datos:

ESTADÍSTICAS:
- Total de simulaciones: ${totalSims}
- Simulaciones completadas: ${completed}
- Puntuación promedio: ${avgScore}/100
- Últimas 5 puntuaciones: ${recentScores.join(', ')}

Por favor, proporciona:

1. **Resumen Ejecutivo** (2-3 líneas): Evaluación general del desempeño

2. **Fortalezas Identificadas** (3-4 puntos): Aspectos positivos específicos

3. **Áreas de Mejora** (3-4 puntos): Aspectos que necesitan trabajo, con sugerencias constructivas

4. **Tendencia** (1-2 líneas): Si está mejorando, manteniendo o empeorando su desempeño

5. **Recomendaciones** (3-4 puntos): Acciones específicas para mejorar

Mantén un tono profesional, constructivo y motivador. El reporte debe ser útil tanto para el profesor como para el estudiante.

Formato: Texto claro en español, con markdown para formato (**, -, etc.)`;

    return await this.generate(prompt, systemPrompt);
  }

  /**
   * Generar retroalimentación personalizada para una simulación específica
   */
  async generateSimulationFeedback(simulationData) {
    const systemPrompt = `Eres un tutor empresarial experto. Proporciona retroalimentación educativa, específica y constructiva.`;

    const { score, decisions, scenarioTitle, finalBudget, initialBudget } = simulationData;
    
    const budgetChange = finalBudget - initialBudget;
    const budgetChangePercent = ((budgetChange / initialBudget) * 100).toFixed(1);

    const prompt = `Genera retroalimentación personalizada para esta simulación:

ESCENARIO: ${scenarioTitle}
PUNTUACIÓN: ${score}/100
PRESUPUESTO INICIAL: $${initialBudget}
PRESUPUESTO FINAL: $${finalBudget}
CAMBIO: ${budgetChangePercent}%

DECISIONES TOMADAS:
${decisions.map((d, i) => `${i + 1}. ${d.text} (Impacto: $${d.budgetImpact}, Puntos: ${d.scoreImpact})`).join('\n')}

Proporciona:
1. **Análisis de decisiones** (2-3 líneas): Qué hizo bien y qué pudo mejorar
2. **Lecciones clave** (2-3 puntos): Qué debería recordar para futuras simulaciones
3. **Próximos pasos** (1-2 sugerencias): Qué practicar o estudiar

Sé específico, constructivo y educativo. Máximo 200 palabras.`;

    return await this.generate(prompt, systemPrompt);
  }

  /**
   * Generar ideas de decisiones para un escenario
   */
  async generateDecisionOptions(scenarioContext, numOptions = 3) {
    const systemPrompt = `Eres un experto en diseño de escenarios educativos empresariales. 
Crea opciones de decisión realistas, variadas en impacto, y educativas.`;

    const prompt = `Para el siguiente contexto empresarial, genera ${numOptions} opciones de decisión:

CONTEXTO:
${scenarioContext}

Cada opción debe:
- Ser una acción empresarial específica y realista
- Tener diferente nivel de riesgo/recompensa
- Incluir impacto financiero estimado
- Tener puntuación basada en lo acertado de la decisión (0-100)
- Incluir retroalimentación educativa explicando el resultado

Formato JSON:
[
  {
    "text": "descripción de la decisión",
    "impact": {
      "budget": número (puede ser negativo),
      "score": número (0-100),
      "feedback": "explicación del resultado"
    }
  }
]

IMPORTANTE: Responde SOLO con el JSON, sin texto adicional.`;

    try {
      const response = await this.generate(prompt, systemPrompt);
      let jsonStr = response.trim();
      jsonStr = jsonStr.replace(/```json\n?/g, '').replace(/```\n?/g, '');
      
      const arrayMatch = jsonStr.match(/\[[\s\S]*\]/);
      if (arrayMatch) {
        jsonStr = arrayMatch[0];
      }
      
      const decisions = JSON.parse(jsonStr);
      return decisions;
    } catch (error) {
      console.error('Error al generar decisiones:', error);
      throw new Error('No se pudieron generar las opciones de decisión.');
    }
  }

  /**
   * Verificar si Ollama está disponible
   */
  async checkHealth() {
    try {
      const response = await fetch(`${this.host}/api/tags`);
      return response.ok;
    } catch (error) {
      return false;
    }
  }
}

module.exports = new OllamaService();