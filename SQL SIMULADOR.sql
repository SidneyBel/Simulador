-- Crear base de datos
CREATE DATABASE IF NOT EXISTS business_simulator
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE business_simulator;
-- Tabla de usuarios
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL COMMENT 'Nombre completo del usuario',
  email VARCHAR(100) NOT NULL UNIQUE COMMENT 'Email único para login',
  password VARCHAR(255) NOT NULL COMMENT 'Contraseña hasheada con bcrypt',
  role ENUM('ADMIN', 'TEACHER', 'STUDENT') NOT NULL DEFAULT 'STUDENT' COMMENT 'Rol del usuario',
  is_active BOOLEAN NOT NULL DEFAULT TRUE COMMENT 'Estado activo/inactivo',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_role (role),
  INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
-- Tabla de escenarios
CREATE TABLE IF NOT EXISTS scenarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL COMMENT 'Título del escenario',
  description TEXT NOT NULL COMMENT 'Descripción detallada del contexto empresarial',
  difficulty ENUM('EASY', 'MEDIUM', 'HARD') NOT NULL DEFAULT 'MEDIUM' COMMENT 'Nivel de dificultad',
  initial_budget DECIMAL(15,2) NOT NULL DEFAULT 100000.00 COMMENT 'Presupuesto inicial en USD',
  time_limit_minutes INT NOT NULL DEFAULT 30 COMMENT 'Tiempo límite en minutos',
  decisions JSON NOT NULL COMMENT 'Array de decisiones posibles con impactos',
  created_by INT NOT NULL COMMENT 'ID del profesor/admin que creó el escenario',
  is_active BOOLEAN NOT NULL DEFAULT TRUE COMMENT 'Estado publicado/borrador',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_scenarios_created_by 
    FOREIGN KEY (created_by) REFERENCES users(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  INDEX idx_difficulty (difficulty),
  INDEX idx_is_active (is_active),
  INDEX idx_created_by (created_by)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
-- Tabla de simulaciones
CREATE TABLE IF NOT EXISTS simulations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL COMMENT 'ID del estudiante que ejecutó la simulación',
  scenario_id INT NOT NULL COMMENT 'ID del escenario utilizado',
  decisions_made JSON NOT NULL COMMENT 'Decisiones tomadas por el usuario',
  final_budget DECIMAL(12,2) NOT NULL COMMENT 'Presupuesto final después de decisiones',
  score INT NOT NULL DEFAULT 0 COMMENT 'Puntuación obtenida (0-100)',
  time_taken_seconds INT NOT NULL COMMENT 'Tiempo empleado en segundos',
  status ENUM('IN_PROGRESS', 'COMPLETED', 'FAILED') NOT NULL DEFAULT 'IN_PROGRESS' COMMENT 'Estado de la simulación',
  feedback TEXT NULL COMMENT 'Retroalimentación generada por el sistema',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_simulations_user_id 
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT fk_simulations_scenario_id 
    FOREIGN KEY (scenario_id) REFERENCES scenarios(id)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_scenario_id (scenario_id),
  INDEX idx_status (status),
  INDEX idx_created_at (created_at),
  INDEX idx_user_scenario (user_id, scenario_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
-- Insertar usuarios de prueba (contraseñas hasheadas: "password123")
INSERT INTO users (name, email, password, role, is_active, created_at, updated_at) VALUES
('Admin Principal', 'admin@simulator.com', '$2a$10$YourHashedPasswordHere', 'ADMIN', TRUE, NOW(), NOW()),
('Profesor Carlos', 'teacher@simulator.com', '$2a$10$YourHashedPasswordHere', 'TEACHER', TRUE, NOW(), NOW()),
('Estudiante María', 'student@simulator.com', '$2a$10$YourHashedPasswordHere', 'STUDENT', TRUE, NOW(), NOW());

-- Nota: Para generar el hash real de "password123" con bcrypt en Node.js:
-- const bcrypt = require('bcryptjs');
-- const hash = await bcrypt.hash('password123', 10);
-- Escenario 1: Crisis de Inventario
INSERT INTO scenarios (
  title, 
  description, 
  difficulty, 
  initial_budget, 
  time_limit_minutes, 
  decisions, 
  created_by, 
  is_active
) VALUES (
  'Crisis de Inventario en Temporada Alta',
  'Tu empresa tiene un exceso de inventario que está generando altos costos de almacenamiento. Debes tomar decisiones rápidas para optimizar el capital de trabajo.',
  'EASY',
  150000.00,
  15,
  '[
    {
      "id": 1,
      "text": "Liquidar inventario con 30% descuento",
      "impact": {
        "budget": -45000,
        "score": 60,
        "feedback": "Recuperaste capital rápidamente pero con pérdidas significativas"
      }
    },
    {
      "id": 2,
      "text": "Implementar campaña de marketing agresiva",
      "impact": {
        "budget": -20000,
        "score": 80,
        "feedback": "Aumentaste ventas sin sacrificar márgenes"
      }
    },
    {
      "id": 3,
      "text": "Negociar mejores términos con proveedores",
      "impact": {
        "budget": 10000,
        "score": 90,
        "feedback": "Excelente decisión estratégica"
      }
    }
  ]',
  2,
  TRUE
);

-- Escenario 2: Expansión Internacional
INSERT INTO scenarios (
  title, 
  description, 
  difficulty, 
  initial_budget, 
  time_limit_minutes, 
  decisions, 
  created_by, 
  is_active
) VALUES (
  'Expansión a Nuevo Mercado',
  'Una oportunidad de expandirse a un nuevo mercado geográfico requiere inversión inmediata. Analiza riesgos y beneficios.',
  'MEDIUM',
  500000.00,
  30,
  '[
    {
      "id": 1,
      "text": "Inversión total agresiva ($250k)",
      "impact": {
        "budget": -250000,
        "score": 85,
        "feedback": "Alta penetración de mercado pero riesgo elevado"
      }
    },
    {
      "id": 2,
      "text": "Entrada gradual con piloto ($100k)",
      "impact": {
        "budget": -100000,
        "score": 95,
        "feedback": "Estrategia prudente que minimiza riesgos"
      }
    },
    {
      "id": 3,
      "text": "Asociación estratégica local ($50k)",
      "impact": {
        "budget": -50000,
        "score": 100,
        "feedback": "Decisión óptima: reduces riesgo y costos"
      }
    }
  ]',
  2,
  TRUE
);

-- Escenario 3: Crisis Financiera
INSERT INTO scenarios (
  title, 
  description, 
  difficulty, 
  initial_budget, 
  time_limit_minutes, 
  decisions, 
  created_by, 
  is_active
) VALUES (
  'Crisis de Liquidez Inmediata',
  'La empresa enfrenta problemas de flujo de caja y los proveedores exigen pago inmediato. Debes actuar rápido.',
  'HARD',
  80000.00,
  20,
  '[
    {
      "id": 1,
      "text": "Solicitar préstamo bancario urgente",
      "impact": {
        "budget": 50000,
        "score": 70,
        "feedback": "Solución temporal pero con altos intereses"
      }
    },
    {
      "id": 2,
      "text": "Vender activos no críticos",
      "impact": {
        "budget": 30000,
        "score": 75,
        "feedback": "Liberas capital pero pierdes capacidad futura"
      }
    },
    {
      "id": 3,
      "text": "Renegociar plazos de pago",
      "impact": {
        "budget": 0,
        "score": 90,
        "feedback": "Decisión estratégica que preserva relaciones"
      }
    },
    {
      "id": 4,
      "text": "Reducir plantilla en 20%",
      "impact": {
        "budget": 25000,
        "score": 50,
        "feedback": "Ahorro inmediato pero impacto en moral y productividad"
      }
    }
  ]',
  2,
  TRUE
);
