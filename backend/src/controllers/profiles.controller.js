const db = require('../models');

/**
 * @desc    Obtener perfil completo de usuario con estadísticas
 * @route   GET /api/profiles/:userId
 * @access  Private
 */
const getUserProfile = async (req, res, next) => {
  try {
    const { userId } = req.params;
    
    // Verificar autorización: el usuario solo puede ver su propio perfil
    // ADMIN puede ver todos, TEACHER puede ver estudiantes
    const isOwner = req.user.id === parseInt(userId);
    const isAdmin = req.user.role === 'ADMIN';
    const isTeacher = req.user.role === 'TEACHER';

    // Si no es el dueño del perfil
    if (!isOwner) {
      // Si es admin, puede ver cualquier perfil
      if (!isAdmin) {
        // Si es teacher, solo puede ver perfiles de estudiantes
        if (isTeacher) {
          const targetUser = await db.User.findByPk(userId, {
            attributes: ['role']
          });
          
          if (!targetUser || targetUser.role !== 'STUDENT') {
            return res.status(403).json({
              success: false,
              message: 'No autorizado para ver este perfil'
            });
          }
        } else {
          // Si no es admin ni teacher, no puede ver otros perfiles
          return res.status(403).json({
            success: false,
            message: 'No autorizado para ver este perfil'
          });
        }
      }
    }

    const user = await db.User.findByPk(userId, {
      attributes: { exclude: ['password'] },
      include: [
        {
          model: db.Simulation,
          as: 'simulations',
          include: [
            {
              model: db.Scenario,
              as: 'scenario',
              attributes: ['id', 'title', 'difficulty']
            }
          ],
          order: [['createdAt', 'DESC']],
          limit: 10
        },
        {
          model: db.Scenario,
          as: 'scenarios',
          attributes: ['id', 'title', 'difficulty', 'isActive', 'createdAt']
        }
      ]
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    // Calcular estadísticas
    const simulations = await db.Simulation.findAll({
      where: { userId },
      attributes: ['score', 'status', 'finalBudget', 'timeTakenSeconds']
    });

    const stats = {
      totalSimulations: simulations.length,
      completed: simulations.filter(s => s.status === 'COMPLETED').length,
      avgScore: simulations.length > 0 
        ? (simulations.reduce((sum, s) => sum + s.score, 0) / simulations.length).toFixed(1)
        : 0,
      bestScore: simulations.length > 0 
        ? Math.max(...simulations.map(s => s.score))
        : 0,
      totalTimeSpent: simulations.reduce((sum, s) => sum + s.timeTakenSeconds, 0)
    };

    res.json({
      success: true,
      data: {
        user,
        stats
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Obtener todos los profesores (para admin)
 * @route   GET /api/profiles/role/teachers
 * @access  Private/Admin
 */
const getTeachers = async (req, res, next) => {
  try {
    const teachers = await db.User.findAll({
      where: { role: 'TEACHER' },
      attributes: { exclude: ['password'] },
      include: [
        {
          model: db.Scenario,
          as: 'scenarios',
          attributes: ['id', 'title', 'isActive']
        }
      ]
    });

    res.json({
      success: true,
      data: { teachers }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Obtener todos los estudiantes (para admin/teacher)
 * @route   GET /api/profiles/role/students
 * @access  Private/Admin/Teacher
 */
const getStudents = async (req, res, next) => {
  try {
    const students = await db.User.findAll({
      where: { role: 'STUDENT' },
      attributes: { exclude: ['password'] },
      include: [
        {
          model: db.Simulation,
          as: 'simulations',
          attributes: ['id', 'score', 'status', 'createdAt'],
          limit: 5,
          order: [['createdAt', 'DESC']]
        }
      ]
    });

    // Agregar estadísticas a cada estudiante
    const studentsWithStats = await Promise.all(
      students.map(async (student) => {
        const allSimulations = await db.Simulation.findAll({
          where: { userId: student.id },
          attributes: ['score', 'status']
        });

        const stats = {
          total: allSimulations.length,
          completed: allSimulations.filter(s => s.status === 'COMPLETED').length,
          avgScore: allSimulations.length > 0
            ? (allSimulations.reduce((sum, s) => sum + s.score, 0) / allSimulations.length).toFixed(1)
            : 0
        };

        return {
          ...student.toJSON(),
          stats
        };
      })
    );

    res.json({
      success: true,
      data: { students: studentsWithStats }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUserProfile,
  getTeachers,
  getStudents
};