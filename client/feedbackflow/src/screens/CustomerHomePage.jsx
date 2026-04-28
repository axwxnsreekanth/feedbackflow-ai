import React, { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  Box, Container, Grid, Paper, Typography, 
  TextField, Button, Divider, InputAdornment, Alert, CircularProgress,
  Card, CardContent, Chip 
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import SendIcon from '@mui/icons-material/Send';
import SearchIcon from '@mui/icons-material/Search';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';

// Import your API service
import { feedbackService } from '../services/api';

export default function CustomerHome() {
  const location = useLocation();
  const navigate = useNavigate();
  
  // User & Form State
  const [user, setUser] = useState(null);
  const [trackingId, setTrackingId] = useState('');
  const [message, setMessage] = useState('');
  
  // API Status State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });
  
  // 👇 New States for Ticket Tracking
  const [feedbacks, setFeedbacks] = useState([]);
  const [isFetchingTickets, setIsFetchingTickets] = useState(false);

  // 👇 Wrapped fetch function in useCallback so we can call it on mount AND after a new submission
  const fetchUserTickets = useCallback(async (email) => {
    setIsFetchingTickets(true);
    try {
      // Make sure your backend returns an array of feedback objects
      const data = await feedbackService.getFeedbacksByEmail(email);
      console.log("data",data)
      setFeedbacks(data || []);
    } catch (error) {
      console.error("Failed to load tickets", error);
    } finally {
      setIsFetchingTickets(false);
    }
  }, []);

  // Load User Data & Fetch Tickets on Component Mount
  useEffect(() => {
    const routerUser = location.state?.user;
    const storedUser = localStorage.getItem('user');

    let currentUser = null;

    if (routerUser) currentUser = routerUser;
    else if (storedUser) currentUser = JSON.parse(storedUser);
    
    if (currentUser) {
      setUser(currentUser);
      // Fetch their tickets immediately
      fetchUserTickets(currentUser.email);
    } else {
      navigate('/login');
    }
  }, [location, navigate, fetchUserTickets]);

  // Handle Feedback Submission
  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatus({ type: '', message: '' });
    
    const payload = { name: user?.name, email: user?.email, message: message };

    try {
      await feedbackService.submitFeedback(payload);
      setStatus({ type: 'success', message: 'Feedback submitted successfully!' });
      setMessage('');
      
      // 👇 Refresh the ticket list so the new feedback appears instantly!
      fetchUserTickets(user.email);
      
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to submit feedback.';
      setStatus({ type: 'error', message: errorMessage });
    } finally {
      setIsSubmitting(false);
    }
  };

  // 👇 Filter the fetched feedbacks based on what the user types in the search box
  // Note: Adjust 'ticket._id' or 'ticket.id' based on what your MongoDB/SQL uses!
  const filteredFeedbacks = feedbacks.filter((ticket) => {
    const ticketId = ticket.feedback_id || ''; // Fallback for different DB ID formats
    return ticketId.toString().toLowerCase().includes(trackingId.toLowerCase());
  });

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.2 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  };

  if (!user) return null; 

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#f0f4f8', pt: 8, pb: 12 }}>
      <Container maxWidth="lg">
        
        {/* Hero Section */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <Box sx={{ textAlign: 'center', mb: 8 }}>
            <SupportAgentIcon sx={{ fontSize: 48, color: '#23a6d5', mb: 2 }} />
            <Typography variant="h3" sx={{ fontWeight: 800, color: '#1a1a1a', letterSpacing: '-0.5px', mb: 2 }}>
              Welcome back, {user.name.split(' ')[0]}!
            </Typography>
            <Typography variant="subtitle1" color="textSecondary" sx={{ maxWidth: 600, mx: 'auto' }}>
              Submit your feedback or check the status of your existing tickets.
            </Typography>
          </Box>
        </motion.div>

        <motion.div variants={containerVariants} initial="hidden" animate="visible">
          <Grid container spacing={6}>
            
            {/* LEFT COLUMN: Submit Feedback */}
            <Grid item xs={12} md={6}>
              <motion.div variants={itemVariants}>
                <Paper elevation={0} sx={{ p: { xs: 3, md: 5 }, borderRadius: '24px', border: '1px solid rgba(209, 213, 219, 0.5)', boxShadow: '0 10px 40px -10px rgba(0,0,0,0.08)', height: '100%' }}>
                  <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>Submit Feedback</Typography>
                  <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
                    Tell us what happened, and we'll take it from there.
                  </Typography>

                  {status.message && (
                    <Alert severity={status.type} sx={{ mb: 3, borderRadius: '12px' }}>{status.message}</Alert>
                  )}

                  <Box component="form" onSubmit={handleSubmitFeedback} sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                    <Box sx={{ px: 2, py: 1, backgroundColor: '#e2f1f8', borderRadius: '8px', display: 'inline-block' }}>
                      <Typography variant="caption" color="textSecondary">
                        Submitting securely as: <strong>{user.email}</strong>
                      </Typography>
                    </Box>

                    <TextField 
                      label="Your Message" multiline rows={6} variant="outlined" fullWidth required 
                      value={message} onChange={(e) => setMessage(e.target.value)}
                      disabled={isSubmitting}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                    />
                    
                    <motion.div whileHover={!isSubmitting ? { scale: 1.02 } : {}} whileTap={!isSubmitting ? { scale: 0.98 } : {}}>
                      <Button 
                        type="submit" variant="contained" size="large" fullWidth disabled={isSubmitting}
                        endIcon={!isSubmitting && <SendIcon />}
                        sx={{ py: 1.5, borderRadius: '12px', fontWeight: 'bold', background: 'linear-gradient(45deg, #23a6d5 30%, #23d5ab 90%)', boxShadow: '0 3px 5px 2px rgba(35, 166, 213, .3)', textTransform: 'none', fontSize: '1rem' }}
                      >
                        {isSubmitting ? <CircularProgress size={24} color="inherit" /> : 'Send to AI Processing'}
                      </Button>
                    </motion.div>
                  </Box>
                </Paper>
              </motion.div>
            </Grid>

            {/* RIGHT COLUMN: Track Status */}
            <Grid item xs={12} md={6}>
              <motion.div variants={itemVariants} style={{ height: '100%' }}>
                <Paper elevation={0} sx={{ p: { xs: 3, md: 5 }, borderRadius: '24px', border: '1px solid rgba(209, 213, 219, 0.5)', boxShadow: '0 10px 40px -10px rgba(0,0,0,0.08)', height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>Your Tickets</Typography>
                  <Typography variant="body2" color="textSecondary" sx={{ mb: 4 }}>
                    View your recent requests or search by Feedback ID.
                  </Typography>

                  <Box sx={{ mb: 4 }}>
                    <TextField 
                      label="Search by ID" variant="outlined" fullWidth 
                      placeholder="e.g., 65f2a1b..."
                      value={trackingId}
                      onChange={(e) => setTrackingId(e.target.value)}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                      InputProps={{ startAdornment: ( <InputAdornment position="start"><SearchIcon color="action" /></InputAdornment> ) }}
                    />
                  </Box>

                  <Divider sx={{ mb: 3 }} />

                  {/* 👇 Ticket List Container (Scrollable) */}
                  <Box sx={{ flexGrow: 1, overflowY: 'auto', pr: 1, maxHeight: '400px', '&::-webkit-scrollbar': { width: '6px' }, '&::-webkit-scrollbar-thumb': { backgroundColor: '#cbd5e1', borderRadius: '4px' } }}>
                    
                    {isFetchingTickets ? (
                      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                        <CircularProgress sx={{ color: '#23a6d5' }} />
                      </Box>
                    ) : filteredFeedbacks.length > 0 ? (
                      <AnimatePresence>
                        {filteredFeedbacks.map((ticket, index) => (
                          <motion.div 
                            key={ticket._id || ticket.id || index}
                            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}
                          >
                            <Card sx={{ mb: 2, borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: 'none' }}>
                              <CardContent sx={{ pb: '16px !important' }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                                  <Typography variant="caption" sx={{ fontWeight: 700, color: '#64748b' }}>
                                    ID: {ticket.feedback_id || ticket.feedback_id || 'N/A'}
                                  </Typography>
                                  {/* You can map your DB status to colors here */}
                                  <Chip 
                                    label={ticket.status || 'Pending'} 
                                    size="small" 
                                    sx={{ fontWeight: 'bold', fontSize: '0.7rem' }}
                                    color={ticket.status === 'RESOLVED' ? 'success' : ticket.status === 'Reviewed' ? 'info' : 'warning'} 
                                  />
                                </Box>
                                <Typography variant="body2" sx={{ color: '#1e293b', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                  "{ticket.message}"
                                </Typography>

                                {/* Optional: Show AI Classification or Admin Response if it exists */}
                                {ticket.adminResponse && (
                                  <Box sx={{ mt: 2, p: 1.5, backgroundColor: '#f8fafc', borderRadius: '8px', borderLeft: '3px solid #23a6d5' }}>
                                    <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#0f172a' }}>Admin Response:</Typography>
                                    <Typography variant="body2" color="textSecondary">{ticket.adminResponse}</Typography>
                                  </Box>
                                )}
                              </CardContent>
                            </Card>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    ) : (
                      <Box sx={{ p: 4, textAlign: 'center', backgroundColor: '#f8fafc', borderRadius: '16px', border: '1px dashed #cbd5e1' }}>
                        <Typography variant="body2" color="textSecondary">
                          {trackingId ? 'No tickets found matching that ID.' : 'You haven\'t submitted any feedback yet.'}
                        </Typography>
                      </Box>
                    )}
                  </Box>

                </Paper>
              </motion.div>
            </Grid>

          </Grid>
        </motion.div>
      </Container>
    </Box>
  );
}