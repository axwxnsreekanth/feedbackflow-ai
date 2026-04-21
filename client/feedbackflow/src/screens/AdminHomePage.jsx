import React, { useState, useEffect } from 'react';
import axios from 'axios'; // Ensure axios is installed: npm install axios
import { 
  Box, Container, Grid, Paper, Typography, 
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, 
  Chip, IconButton, Tooltip, Avatar, AppBar, Toolbar, CircularProgress
} from '@mui/material';
import { motion } from 'framer-motion';

// Icons
import NotificationsIcon from '@mui/icons-material/Notifications';
import VisibilityIcon from '@mui/icons-material/Visibility';
import AutoAwesome from '@mui/icons-material/AutoAwesome';
import BugReportIcon from '@mui/icons-material/BugReport';
import ReceiptIcon from '@mui/icons-material/Receipt';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';

// Helper component for the Metric Cards
const StatCard = ({ title, value, icon, color, bg }) => (
  <Paper 
    elevation={0} 
    sx={{ 
      p: 3, borderRadius: '20px', 
      border: '1px solid rgba(209, 213, 219, 0.5)',
      display: 'flex', alignItems: 'center', gap: 3
    }}
  >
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

  // 1. Fetch data from your backend
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Replace with your actual backend URL
        const response = await axios.get('http://localhost:8080/api/feedback');
        setComplaints(response.data);
      } catch (error) {
        console.error("Error fetching data from database:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleViewDetails = (feedbackId) => {
    console.log("Navigating to details for:", feedbackId);
    // You can use useNavigate() here to go to /admin/feedback/${feedbackId}
  };

  const getCategoryIcon = (category) => {
    switch(category) {
      case 'Technical': return <BugReportIcon fontSize="small" sx={{ mr: 0.5 }} />;
      case 'Billing': return <ReceiptIcon fontSize="small" sx={{ mr: 0.5 }} />;
      default: return <SupportAgentIcon fontSize="small" sx={{ mr: 0.5 }} />;
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#f0f4f8' }}>
      <AppBar position="static" elevation={0} sx={{ backgroundColor: '#fff', borderBottom: '1px solid rgba(209, 213, 219, 0.5)' }}>
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <AutoAwesome sx={{ color: '#23a6d5', fontSize: 28 }} />
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#1a1a1a' }}>
              FeedbackFlow <span style={{ color: '#23a6d5' }}>Admin</span>
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <IconButton><NotificationsIcon /></IconButton>
            <Avatar sx={{ width: 32, height: 32, bgcolor: '#23a6d5' }}>A</Avatar>
          </Box>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={3}>
            <StatCard title="Total Tickets" value={complaints.length} icon={<ReceiptIcon />} color="#23a6d5" bg="rgba(35, 166, 213, 0.1)" />
          </Grid>
          {/* Add other StatCards here based on filtered complaints length */}
        </Grid>

        <TableContainer component={Paper} elevation={0} sx={{ borderRadius: '20px', border: '1px solid rgba(209, 213, 219, 0.5)' }}>
          <Table>
            <TableHead sx={{ backgroundColor: '#f8fafc' }}>
              <TableRow>
                <TableCell>Ticket ID</TableCell>
                <TableCell>Customer</TableCell>
                <TableCell>Message</TableCell>
                <TableCell>AI Category</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {complaints.map((row) => (
                <TableRow key={row.id} hover>
                  <TableCell sx={{ fontWeight: 'bold', color: '#23a6d5' }}>{row.id}</TableCell>
                  <TableCell>{row.name}</TableCell>
                  <TableCell sx={{ maxWidth: 300, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {row.message}
                  </TableCell>
                  <TableCell>
                    <Chip icon={getCategoryIcon(row.category)} label={row.category} size="small" variant="outlined" />
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={row.status} 
                      size="small"
                      sx={{ 
                        backgroundColor: row.status === 'Open' ? '#fff7ed' : '#f0fdf4',
                        color: row.status === 'Open' ? '#c2410c' : '#15803d'
                      }} 
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="View Details">
                      <IconButton onClick={() => handleViewDetails(row.id)}>
                        <VisibilityIcon />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Container>
    </Box>
  );
}