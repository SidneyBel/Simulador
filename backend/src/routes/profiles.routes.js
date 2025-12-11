const express = require('express');
const router = express.Router();
const {
  getUserProfile,
  getTeachers,
  getStudents
} = require('../controllers/profiles.controller');
const { protect, authorize } = require('../middlewares/auth.middleware');

// Todas las rutas requieren autenticación
router.use(protect);

// IMPORTANTE: Las rutas más específicas PRIMERO
router.get('/role/teachers', authorize('ADMIN'), getTeachers);
router.get('/role/students', authorize('ADMIN', 'TEACHER'), getStudents);

// Luego las rutas con parámetros
router.get('/:userId', getUserProfile);

module.exports = router;