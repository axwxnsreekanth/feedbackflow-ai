import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; // 👈 Import navigate
import { authService } from '../services/api'; // 👈 Import your new API service
import { 
  Box, TextField, Button, Typography, Paper, 
  InputAdornment, IconButton, Container, Alert, CircularProgress 
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import AutoAwesome from '@mui/icons-material/AutoAwesome';

export default function LoginPage() {
  const navigate = useNavigate(); // Initialize router

  // State management
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Form Data State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);

    try {
    // Inside your handleSubmit function in LoginPage.js

      if (isLogin) {
        // --- LOGIN FLOW ---
        const response = await authService.login({
          email: formData.email,
          password: formData.password
        });

        console.log("Success:", response.message);

        // 1. Save user data to localStorage so it persists across page refreshes
        localStorage.setItem('user', JSON.stringify(response.user));

        // 2. Pass the user data directly through the router state
        if (response.user.role === 'ADMIN') {
          navigate('/admin', { state: { user: response.user } });
        } else {
          navigate('/customer', { state: { user: response.user } }); 
        }

      }else {
        // --- REGISTER FLOW ---
        await authService.register(formData);
        // On success, automatically switch them to the login view
        setIsLogin(true);
        setErrorMsg('Registration successful! Please sign in.');
      }
    } catch (error) {
      setErrorMsg(error.message || "An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f0f4f8' }}>
      <Container maxWidth="xs">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <Paper elevation={0} sx={{ p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', backgroundColor: '#ffffff', borderRadius: '24px', border: '1px solid rgba(209, 213, 219, 0.5)', boxShadow: '0 10px 40px -10px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
            
            <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
              <AutoAwesome sx={{ color: '#23a6d5', fontSize: 32 }} />
              <Typography variant="h5" sx={{ fontWeight: 800, letterSpacing: -0.5, color: '#1a1a1a' }}>
                FeedbackFlow <span style={{ color: '#23a6d5' }}>AI</span>
              </Typography>
            </Box>

            {/* Error or Success Messages */}
            {errorMsg && (
              <Alert severity={errorMsg.includes('successful') ? 'success' : 'error'} sx={{ width: '100%', mb: 2, borderRadius: '12px' }}>
                {errorMsg}
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit} noValidate sx={{ width: '100%' }}>
              <AnimatePresence>
                {!isLogin && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                    <TextField
                      margin="normal"
                      required
                      fullWidth
                      name="name" // 👈 Added name attribute
                      label="Full Name"
                      value={formData.name}
                      onChange={handleInputChange}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' }, mb: 2 }}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              <TextField
                margin="normal"
                required
                fullWidth
                name="email" // 👈 Added name attribute
                label="Email Address"
                value={formData.email}
                onChange={handleInputChange}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
              />
              <TextField
                margin="normal"
                required
                fullWidth
                name="password" // 👈 Added name attribute
                label="Password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={handleInputChange}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  disabled={isLoading}
                  sx={{
                    mt: 3, mb: 2, py: 1.5, borderRadius: '12px', textTransform: 'none', fontSize: '1rem', fontWeight: 'bold',
                    background: 'linear-gradient(45deg, #23a6d5 30%, #23d5ab 90%)',
                    boxShadow: '0 3px 5px 2px rgba(35, 166, 213, .3)',
                  }}
                >
                  {isLoading ? <CircularProgress size={24} color="inherit" /> : (isLogin ? "Sign In" : "Create Account")}
                </Button>
              </motion.div>

              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1 }}>
                <Button 
                  disableRipple
                  onClick={() => setIsLogin(!isLogin)}
                  sx={{ textTransform: 'none', color: '#666', '&:hover': { backgroundColor: 'transparent', color: '#23a6d5' } }}
                >
                  {isLogin ? "Don't have an account? Sign Up" : "Already have an account? Sign In"}
                </Button>
              </Box>
            </Box>
          </Paper>
        </motion.div>
      </Container>
    </Box>
  );
}