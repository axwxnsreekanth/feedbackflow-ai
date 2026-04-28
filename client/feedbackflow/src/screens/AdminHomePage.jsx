import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Box, Container, Grid, Paper, Typography, 
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, 
  Chip, IconButton, Tooltip, Avatar, AppBar, Toolbar, CircularProgress,
  FormControl, Select, MenuItem, Dialog, DialogTitle, DialogContent, 
  DialogActions, TextField, Button, Divider
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';

// Icons
import NotificationsIcon from '@mui/icons-material/Notifications';
import AutoAwesome from '@mui/icons-material/AutoAwesome';
import BugReportIcon from '@mui/icons-material/BugReport';
import ReceiptIcon from '@mui/icons-material/Receipt';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import FilterListIcon from '@mui/icons-material/FilterList';
import ReplyIcon from '@mui/icons-material/Reply';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

// Reusable Stat Card
const StatCard = ({ title, value, icon, color, bg }) => (
  <Paper elevation={0} sx={{ p: 3, borderRadius: '20px', border: '1px solid rgba(209, 213, 219, 0.5)', display: 'flex', alignItems: 'center', gap: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
    <Avatar sx={{ bgcolor: bg, color: color, width: 56, height: 56 }}>{icon}</Avatar>
    <Box>
      <Typography variant="body2" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
        {title}
      </Typography>
      <Typography variant="h4" sx={{ fontWeight: 800, color: '#1a1a1a' }}>{value}</Typography>
    </Box>
  </Paper>
);

export default function AdminDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filtering state (Default to Open)
  const [filter, setFilter] = useState('OPEN');
  
  // Dialog (Modal) state for responding
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [adminResponse, setAdminResponse] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 1. Fetch data on load
  const fetchFeedbacks = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/feedback'); // Adjust URL if needed
      setComplaints(response.data);
      console.log(data)
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  // 2. Handle Admin Response Submission
// 2. Handle Admin Response Submission
  const handleRespond = async () => {
    if (!adminResponse.trim()) return;
    setIsSubmitting(true);
    
    const ticketId = selectedTicket.feedback_id || selectedTicket.id; // Handles both MongoDB or SQL IDs

    try {
      await axios.put(`http://localhost:8080/api/feedback/${ticketId}/respond`, {
        response: adminResponse,
        status: 'RESOLVED' 
      });

      // Automatically reload the entire page upon success
      window.location.reload();

    } catch (error) {
      console.error("Error saving response:", error);
      alert("Failed to save response. Check console for details.");
      setIsSubmitting(false); // Stop the loading spinner if it fails
    } 
  };

  // Dialog Controls
  const handleOpenDialog = (ticket) => {
    setSelectedTicket(ticket);
    setAdminResponse(ticket.adminResponse || ''); // Pre-fill if they already responded
  };

  const handleCloseDialog = () => {
    setSelectedTicket(null);
    setAdminResponse('');
  };

  const getCategoryIcon = (category) => {
    switch(category) {
      case 'Technical': return <BugReportIcon fontSize="small" sx={{ mr: 0.5 }} />;
      case 'Billing': return <ReceiptIcon fontSize="small" sx={{ mr: 0.5 }} />;
      default: return <SupportAgentIcon fontSize="small" sx={{ mr: 0.5 }} />;
    }
  };

  // Filter Logic
  const filteredComplaints = complaints.filter(ticket => {
    if (filter === 'All') return true;
    return ticket.status === filter;
  });

  // Calculate stats dynamically
  const openCount = complaints.filter(c => c.status === 'OPEN').length;
  const resolvedCount = complaints.filter(c => c.status === 'RESOLVED' || c.status === 'Solved').length;

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f0f4f8' }}>
        <CircularProgress sx={{ color: '#23a6d5' }} />
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#f4f7f9' }}>
      {/* Sleek Admin Header */}
      <AppBar position="static" elevation={0} sx={{ backgroundColor: '#fff', borderBottom: '1px solid rgba(209, 213, 219, 0.4)' }}>
        <Toolbar sx={{ justifyContent: 'space-between', px: { xs: 2, md: 5 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <AutoAwesome sx={{ color: '#23a6d5', fontSize: 28 }} />
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#1a1a1a', letterSpacing: '-0.5px' }}>
              FeedbackFlow <span style={{ color: '#23a6d5' }}>Admin</span>
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            <IconButton sx={{ color: '#64748b' }}><NotificationsIcon /></IconButton>
            <Avatar sx={{ width: 38, height: 38, bgcolor: '#0f172a', fontWeight: 'bold' }}>AD</Avatar>
          </Box>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: 5 }}>
        
        {/* Dynamic Metric Cards */}
        <Grid container spacing={3} sx={{ mb: 5 }}>
          <Grid item xs={12} md={4}>
            <StatCard title="Open Tickets" value={openCount} icon={<SupportAgentIcon />} color="#c2410c" bg="#fff7ed" />
          </Grid>
          <Grid item xs={12} md={4}>
            <StatCard title="Resolved Tickets" value={resolvedCount} icon={<CheckCircleIcon />} color="#15803d" bg="#f0fdf4" />
          </Grid>
          <Grid item xs={12} md={4}>
            <StatCard title="Total Tickets" value={complaints.length} icon={<ReceiptIcon />} color="#23a6d5" bg="rgba(35, 166, 213, 0.1)" />
          </Grid>
        </Grid>

        {/* Table Controls Container */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h5" sx={{ fontWeight: 800, color: '#0f172a' }}>Ticket Queue</Typography>
          
          <FormControl size="small" sx={{ minWidth: 200, backgroundColor: '#fff', borderRadius: '12px' }}>
            <Select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              displayEmpty
              sx={{ borderRadius: '12px', fontWeight: 'bold', '& fieldset': { borderColor: 'rgba(209, 213, 219, 0.5)' } }}
              startAdornment={<FilterListIcon sx={{ color: '#94a3b8', mr: 1, ml: 1 }} />}
            >
              <MenuItem value="OPEN">Show Open</MenuItem>
              <MenuItem value="RESOLVED">Show Resolved</MenuItem>
              <MenuItem value="All">Show All</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {/* Beautiful Table */}
        <TableContainer component={Paper} elevation={0} sx={{ borderRadius: '24px', border: '1px solid rgba(209, 213, 219, 0.4)', boxShadow: '0 10px 40px -10px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
          <Table>
            <TableHead sx={{ backgroundColor: '#f8fafc' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 600, color: '#64748b' }}>Ticket ID</TableCell>
                <TableCell sx={{ fontWeight: 600, color: '#64748b' }}>Customer</TableCell>
                <TableCell sx={{ fontWeight: 600, color: '#64748b' }}>Message</TableCell>
                <TableCell sx={{ fontWeight: 600, color: '#64748b' }}>AI Category</TableCell>
                <TableCell sx={{ fontWeight: 600, color: '#64748b' }}>Status</TableCell>
                <TableCell align="right" sx={{ fontWeight: 600, color: '#64748b' }}>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <AnimatePresence>
                {filteredComplaints.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 6, color: '#94a3b8' }}>
                      No {filter.toLowerCase()} tickets found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredComplaints.map((row) => (
                    <TableRow 
                      key={row.feedback_id || row.id} 
                      hover 
                      sx={{ '&:hover': { backgroundColor: '#f1f5f9' }, transition: 'background-color 0.2s ease' }}
                    >
                      <TableCell sx={{ fontWeight: 'bold', color: '#23a6d5' }}>{row.feedback_id || row.id}</TableCell>
                      <TableCell sx={{ fontWeight: 500, color: '#1e293b' }}>
                        {row.name}<br/>
                        <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{row.email}</span>
                      </TableCell>
                      <TableCell sx={{ maxWidth: 250, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: '#475569' }}>
                        "{row.message}"
                      </TableCell>
                      <TableCell>
                        <Chip icon={getCategoryIcon(row.category)} label={row.category || 'Unsorted'} size="small" variant="outlined" sx={{ fontWeight: 600, borderRadius: '8px' }} />
                      </TableCell>
                      <TableCell>
                        <Chip 
                          label={row.status} size="small"
                          sx={{ 
                            fontWeight: 'bold', borderRadius: '8px',
                            backgroundColor: row.status === 'Open' ? '#fff7ed' : '#f0fdf4',
                            color: row.status === 'OPEN' ? '#c2410c' : '#15803d'
                          }} 
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Button 
                          variant="contained" 
                          size="small"
                          onClick={() => handleOpenDialog(row)}
                          endIcon={row.status === 'Open' ? <ReplyIcon /> : <CheckCircleIcon />}
                          sx={{ 
                            borderRadius: '10px', textTransform: 'none', fontWeight: 'bold', boxShadow: 'none',
                            backgroundColor: row.status === 'Open' ? '#23a6d5' : '#e2e8f0',
                            color: row.status === 'Open' ? '#fff' : '#64748b',
                            '&:hover': { backgroundColor: row.status === 'OPEN' ? '#1c88b0' : '#cbd5e1', boxShadow: 'none' }
                          }}
                        >
                          {row.status === 'OPEN' ? 'Respond' : 'View'}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </AnimatePresence>
            </TableBody>
          </Table>
        </TableContainer>
      </Container>

      {/* --- Response Modal (Dialog) --- */}
     {/* --- Response Modal (Dialog) --- */}
      <Dialog 
        open={Boolean(selectedTicket)} 
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: '24px', p: 1 } }}
      >
        {selectedTicket && (
          <>
            <DialogTitle sx={{ pb: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 800, color: '#0f172a' }}>Ticket Details</Typography>
                <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 'bold' }}>ID: {selectedTicket._id || selectedTicket.id}</Typography>
              </Box>
              <Chip 
                label={selectedTicket.status} 
                sx={{ 
                  fontWeight: 'bold', 
                  /* Fixed case sensitivity below */
                  backgroundColor: selectedTicket.status?.toUpperCase() === 'OPEN' ? '#fff7ed' : '#f0fdf4',
                  color: selectedTicket.status?.toUpperCase() === 'OPEN' ? '#c2410c' : '#15803d'
                }} 
              />
            </DialogTitle>
            
            <DialogContent>
              <Box sx={{ backgroundColor: '#f8fafc', p: 3, borderRadius: '16px', mb: 4, border: '1px solid #e2e8f0' }}>
                <Typography variant="subtitle2" sx={{ color: '#64748b', mb: 0.5 }}>Customer Name</Typography>
                <Typography variant="body1" sx={{ fontWeight: 600, mb: 2, color: '#0f172a' }}>{selectedTicket.name} ({selectedTicket.email})</Typography>
                
                <Typography variant="subtitle2" sx={{ color: '#64748b', mb: 0.5 }}>Customer Message</Typography>
                <Typography variant="body1" sx={{ color: '#334155', fontStyle: 'italic', borderLeft: '3px solid #cbd5e1', pl: 2 }}>
                  "{selectedTicket.message}"
                </Typography>
              </Box>

              <Divider sx={{ mb: 3 }} />

              <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2, color: '#0f172a' }}>
                {selectedTicket.status?.toUpperCase() === 'RESOLVED' ? "Your Previous Response" : "Draft Your Response"}
              </Typography>
              
              <TextField
                multiline
                rows={5}
                fullWidth
                variant="outlined"
                placeholder="Type your official response to the customer here..."
                value={adminResponse}
                onChange={(e) => setAdminResponse(e.target.value)}
                /* Fixed case sensitivity below */
                disabled={selectedTicket.status?.toUpperCase() === 'RESOLVED'} 
                sx={{ 
                  '& .MuiOutlinedInput-root': { borderRadius: '16px' },
                  backgroundColor: selectedTicket.status?.toUpperCase() === 'RESOLVED' ? '#f1f5f9' : '#fff'
                }}
              />
            </DialogContent>
            
            <DialogActions sx={{ px: 3, pb: 3 }}>
              <Button onClick={handleCloseDialog} sx={{ color: '#64748b', fontWeight: 'bold', textTransform: 'none' }}>
                Cancel
              </Button>
              
              {/* THE FIX: Standardizing the string check to uppercase */}
              {selectedTicket.status?.toUpperCase() === 'OPEN' && (
                <Button 
                  onClick={handleRespond} 
                  variant="contained" 
                  disabled={isSubmitting || !adminResponse.trim()}
                  sx={{ 
                    borderRadius: '12px', px: 4, py: 1, fontWeight: 'bold', textTransform: 'none',
                    background: 'linear-gradient(45deg, #23a6d5 30%, #23d5ab 90%)',
                    boxShadow: '0 4px 15px rgba(35, 166, 213, 0.3)'
                  }}
                >
                  {isSubmitting ? <CircularProgress size={24} color="inherit" /> : 'Send & Resolve Ticket'}
                </Button>
              )}
            </DialogActions>
          </>
        )}
      </Dialog>

    </Box>
  );
}