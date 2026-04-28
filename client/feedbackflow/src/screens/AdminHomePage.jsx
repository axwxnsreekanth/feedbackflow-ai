import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Box, Container, Grid, Paper, Typography, 
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, 
  Chip, IconButton, Avatar, AppBar, Toolbar, CircularProgress,
  Drawer, Button, Divider, TextField, Tabs, Tab,
  FormControl, Select, MenuItem // Re-added for the Dropdown
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';

// Icons
import NotificationsIcon from '@mui/icons-material/Notifications';
import AutoAwesome from '@mui/icons-material/AutoAwesome';
import BugReportIcon from '@mui/icons-material/BugReport';
import ReceiptIcon from '@mui/icons-material/Receipt';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import ReplyIcon from '@mui/icons-material/Reply';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloseIcon from '@mui/icons-material/Close';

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
  
  // Filtering state
  const [filter, setFilter] = useState('OPEN'); // Controlled by Tabs
  const [categoryFilter, setCategoryFilter] = useState('All'); // Controlled by Dropdown
  
  // Drawer state for responding
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [adminResponse, setAdminResponse] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchFeedbacks = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/feedback');
      setComplaints(response.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  const handleRespond = async () => {
    if (!adminResponse.trim()) return;
    setIsSubmitting(true);
    
    const ticketId = selectedTicket.feedback_id || selectedTicket.id;

    try {
      await axios.put(`http://localhost:8080/api/feedback/${ticketId}/respond`, {
        response: adminResponse,
        status: 'RESOLVED' 
      });
      window.location.reload();
    } catch (error) {
      console.error("Error saving response:", error);
      alert("Failed to save response.");
      setIsSubmitting(false);
    } 
  };

  const handleOpenDrawer = (ticket) => {
    setSelectedTicket(ticket);
    setAdminResponse(ticket.adminResponse || '');
  };

  const handleCloseDrawer = () => {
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

  const uniqueCategories = ['All', ...Array.from(new Set(complaints.map(c => c.category || 'Unsorted')))];

  const filteredComplaints = complaints.filter(ticket => {
    const matchStatus = filter === 'All' || ticket.status === filter;
    const ticketCategory = ticket.category || 'Unsorted';
    const matchCategory = categoryFilter === 'All' || ticketCategory === categoryFilter;
    return matchStatus && matchCategory;
  });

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
      {/* Header */}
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
        
        {/* Metric Cards */}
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

        {/* MODERN FILTER CONTROLS (Tabs + Dropdown) */}
        <Paper elevation={0} sx={{ p: 2, mb: 4, borderRadius: '20px', border: '1px solid rgba(209, 213, 219, 0.4)', backgroundColor: '#fff' }}>
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, justifyContent: 'space-between', alignItems: { md: 'center' }, gap: 3 }}>
            
            {/* 1. Status Tabs */}
            <Tabs 
              value={filter} 
              onChange={(e, newValue) => setFilter(newValue)} 
              textColor="primary" 
              indicatorColor="primary"
              sx={{ minHeight: 40, '& .MuiTab-root': { fontWeight: 700, textTransform: 'none', fontSize: '1rem', minHeight: 40 } }}
            >
              <Tab label={`Open Queue (${openCount})`} value="OPEN" />
              <Tab label="Resolved" value="RESOLVED" />
              <Tab label="All Tickets" value="All" />
            </Tabs>

            {/* 2. Category Dropdown */}
            <FormControl size="small" sx={{ minWidth: 220, backgroundColor: '#f8fafc', borderRadius: '12px' }}>
              <Select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                displayEmpty
                sx={{ 
                  borderRadius: '12px', 
                  fontWeight: 'bold', 
                  color: '#0f172a',
                  '& fieldset': { borderColor: 'rgba(209, 213, 219, 0.5)' },
                  '&:hover fieldset': { borderColor: '#23a6d5' }
                }}
                startAdornment={<AutoAwesome sx={{ color: '#94a3b8', mr: 1.5, ml: 1, fontSize: 20 }} />}
              >
                {uniqueCategories.map((cat) => (
                  <MenuItem key={cat} value={cat} sx={{ fontWeight: 500 }}>
                    {cat === 'All' ? 'All AI Categories' : cat}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            
          </Box>
        </Paper>

        {/* Table Container */}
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
                      No tickets match the selected filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredComplaints.map((row) => (
                    <TableRow key={row.feedback_id || row.id} hover sx={{ '&:hover': { backgroundColor: '#f1f5f9' }, transition: 'background-color 0.2s ease' }}>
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
                            backgroundColor: row.status === 'Open' || row.status === 'OPEN' ? '#fff7ed' : '#f0fdf4',
                            color: row.status === 'Open' || row.status === 'OPEN' ? '#c2410c' : '#15803d'
                          }} 
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Button 
                          variant="contained" 
                          size="small"
                          onClick={() => handleOpenDrawer(row)}
                          endIcon={row.status === 'Open' || row.status === 'OPEN' ? <ReplyIcon /> : <CheckCircleIcon />}
                          sx={{ 
                            borderRadius: '10px', textTransform: 'none', fontWeight: 'bold', boxShadow: 'none',
                            backgroundColor: row.status === 'Open' || row.status === 'OPEN' ? '#23a6d5' : '#e2e8f0',
                            color: row.status === 'Open' || row.status === 'OPEN' ? '#fff' : '#64748b',
                            '&:hover': { backgroundColor: row.status === 'Open' || row.status === 'OPEN' ? '#1c88b0' : '#cbd5e1', boxShadow: 'none' }
                          }}
                        >
                          {row.status === 'Open' || row.status === 'OPEN' ? 'Respond' : 'View'}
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

      {/* --- Slide-Over Drawer --- */}
      <Drawer 
        anchor="right" 
        open={Boolean(selectedTicket)} 
        onClose={handleCloseDrawer}
        PaperProps={{ 
          sx: { 
            width: { xs: '100%', sm: 550 }, 
            borderTopLeftRadius: { xs: 0, sm: 24 }, 
            borderBottomLeftRadius: { xs: 0, sm: 24 },
            p: 4,
            boxShadow: '-10px 0 40px rgba(0,0,0,0.1)'
          } 
        }}
      >
        {selectedTicket && (
          <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            
            {/* Drawer Header */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 800, color: '#0f172a', mb: 1 }}>Ticket Workspace</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 'bold' }}>ID: {selectedTicket._id || selectedTicket.id}</Typography>
                  <Chip 
                    label={selectedTicket.status} size="small"
                    sx={{ 
                      fontWeight: 'bold', fontSize: '0.7rem',
                      backgroundColor: selectedTicket.status?.toUpperCase() === 'OPEN' ? '#fff7ed' : '#f0fdf4',
                      color: selectedTicket.status?.toUpperCase() === 'OPEN' ? '#c2410c' : '#15803d'
                    }} 
                  />
                </Box>
              </Box>
              <IconButton onClick={handleCloseDrawer} sx={{ backgroundColor: '#f1f5f9', '&:hover': { backgroundColor: '#e2e8f0' } }}>
                <CloseIcon fontSize="small" />
              </IconButton>
            </Box>
            
            {/* Customer Details Box */}
            <Box sx={{ backgroundColor: '#f8fafc', p: 3, borderRadius: '16px', mb: 4, border: '1px solid #e2e8f0' }}>
              <Typography variant="subtitle2" sx={{ color: '#64748b', mb: 0.5, textTransform: 'uppercase', fontSize: '0.75rem', fontWeight: 700 }}>Customer Info</Typography>
              <Typography variant="body1" sx={{ fontWeight: 600, mb: 3, color: '#0f172a' }}>{selectedTicket.name} <br/><span style={{fontWeight: 400, color: '#64748b'}}>{selectedTicket.email}</span></Typography>
              
              <Typography variant="subtitle2" sx={{ color: '#64748b', mb: 1, textTransform: 'uppercase', fontSize: '0.75rem', fontWeight: 700 }}>Original Message</Typography>
              <Typography variant="body1" sx={{ color: '#334155', fontStyle: 'italic', borderLeft: '3px solid #cbd5e1', pl: 2, py: 0.5 }}>
                "{selectedTicket.message}"
              </Typography>
            </Box>

            <Divider sx={{ mb: 4 }} />

            {/* Response Area */}
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2, color: '#0f172a' }}>
                {selectedTicket.status?.toUpperCase() === 'RESOLVED' ? "Your Previous Response" : "Draft Your Response"}
              </Typography>
              
              <TextField
                multiline
                rows={8}
                fullWidth
                variant="outlined"
                placeholder="Type your official response to the customer here..."
                value={adminResponse}
                onChange={(e) => setAdminResponse(e.target.value)}
                disabled={selectedTicket.status?.toUpperCase() === 'RESOLVED'} 
                sx={{ 
                  '& .MuiOutlinedInput-root': { borderRadius: '16px' },
                  backgroundColor: selectedTicket.status?.toUpperCase() === 'RESOLVED' ? '#f1f5f9' : '#fff'
                }}
              />
            </Box>

            {/* Drawer Footer Actions */}
            <Box sx={{ pt: 3, mt: 'auto', display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
              <Button onClick={handleCloseDrawer} variant="outlined" sx={{ borderRadius: '12px', fontWeight: 'bold', textTransform: 'none', borderColor: '#cbd5e1', color: '#64748b' }}>
                Close
              </Button>
              
              {selectedTicket.status?.toUpperCase() === 'OPEN' && (
                <Button 
                  onClick={handleRespond} 
                  variant="contained" 
                  disabled={isSubmitting || !adminResponse.trim()}
                  sx={{ 
                    borderRadius: '12px', px: 4, py: 1.5, fontWeight: 'bold', textTransform: 'none',
                    background: 'linear-gradient(45deg, #23a6d5 30%, #23d5ab 90%)',
                    boxShadow: '0 4px 15px rgba(35, 166, 213, 0.3)'
                  }}
                >
                  {isSubmitting ? <CircularProgress size={24} color="inherit" /> : 'Send & Resolve Ticket'}
                </Button>
              )}
            </Box>

          </Box>
        )}
      </Drawer>

    </Box>
  );
}