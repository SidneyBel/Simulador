import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Box,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  Chip,
  IconButton,
  Button,
  CircularProgress
} from '@mui/material';
import {
  Visibility,
  School,
  Person,
  ArrowBack
} from '@mui/icons-material';
import { profileService } from '../services/profileService';
import { useAuth } from '../contexts/AuthContext';

const UsersList = () => {
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const [tabValue, setTabValue] = useState(0);
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      if (currentUser.role === 'ADMIN') {
        const [teachersRes, studentsRes] = await Promise.all([
          profileService.getTeachers(),
          profileService.getStudents()
        ]);
        setTeachers(teachersRes.data.teachers);
        setStudents(studentsRes.data.students);
      } else if (currentUser.role === 'TEACHER') {
        const studentsRes = await profileService.getStudents();
        setStudents(studentsRes.data.students);
      }
    } catch (error) {
      console.error('Error cargando usuarios:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  if (loading) {
    return (
      <Container sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Button
        startIcon={<ArrowBack />}
        onClick={() => navigate('/dashboard')}
        sx={{ mb: 3 }}
      >
        Volver al Dashboard
      </Button>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom>
          Gestión de Usuarios
        </Typography>

        {currentUser.role === 'ADMIN' && (
          <Tabs value={tabValue} onChange={handleTabChange} sx={{ mb: 3 }}>
            <Tab label="Profesores" icon={<School />} iconPosition="start" />
            <Tab label="Estudiantes" icon={<Person />} iconPosition="start" />
          </Tabs>
        )}

        {/* Tabla de Profesores */}
        {(currentUser.role === 'ADMIN' && tabValue === 0) && (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Profesor</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Escenarios Creados</TableCell>
                  <TableCell>Estado</TableCell>
                  <TableCell align="center">Acciones</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {teachers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      No hay profesores registrados
                    </TableCell>
                  </TableRow>
                ) : (
                  teachers.map((teacher) => (
                    <TableRow key={teacher.id}>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Avatar sx={{ bgcolor: 'warning.main' }}>
                            {teacher.name.charAt(0).toUpperCase()}
                          </Avatar>
                          <Typography>{teacher.name}</Typography>
                        </Box>
                      </TableCell>
                      <TableCell>{teacher.email}</TableCell>
                      <TableCell>
                        <Chip 
                          label={teacher.scenarios?.length || 0} 
                          color="primary" 
                          size="small" 
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={teacher.isActive ? 'Activo' : 'Inactivo'}
                          color={teacher.isActive ? 'success' : 'default'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell align="center">
                        <IconButton
                          color="primary"
                          onClick={() => navigate(`/profile/${teacher.id}`)}
                        >
                          <Visibility />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {/* Tabla de Estudiantes */}
        {((currentUser.role === 'ADMIN' && tabValue === 1) || currentUser.role === 'TEACHER') && (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Estudiante</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Simulaciones</TableCell>
                  <TableCell>Completadas</TableCell>
                  <TableCell>Promedio</TableCell>
                  <TableCell align="center">Acciones</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {students.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      No hay estudiantes registrados
                    </TableCell>
                  </TableRow>
                ) : (
                  students.map((student) => (
                    <TableRow key={student.id}>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Avatar sx={{ bgcolor: 'success.main' }}>
                            {student.name.charAt(0).toUpperCase()}
                          </Avatar>
                          <Typography>{student.name}</Typography>
                        </Box>
                      </TableCell>
                      <TableCell>{student.email}</TableCell>
                      <TableCell>
                        <Chip 
                          label={student.stats?.total || 0} 
                          color="info" 
                          size="small" 
                        />
                      </TableCell>
                      <TableCell>
                        <Chip 
                          label={student.stats?.completed || 0} 
                          color="success" 
                          size="small" 
                        />
                      </TableCell>
                      <TableCell>
                        <Chip 
                          label={student.stats?.avgScore || 0}
                          color={
                            student.stats?.avgScore >= 90 ? 'success' :
                            student.stats?.avgScore >= 70 ? 'info' :
                            student.stats?.avgScore >= 50 ? 'warning' : 'error'
                          }
                          size="small" 
                        />
                      </TableCell>
                      <TableCell align="center">
                        <IconButton
                          color="primary"
                          onClick={() => navigate(`/profile/${student.id}`)}
                        >
                          <Visibility />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>
    </Container>
  );
};

export default UsersList;