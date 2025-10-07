import React, { useState } from "react";
import { useSelector } from "react-redux";
import {
  useCreateSupportMutation,
  useGetSupportQuery,
} from "../features/gateway/gatewayAPI";

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormGroup,
  MenuItem,
  Paper,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";

import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import dayjs from "dayjs";

const initialSupport = {
    user_id: "",
  issue: "",
  status: "",
};

const statusOptions = [
  { value: "open", label: "Open" },
  { value: "in_progress", label: "In Progress" },
  { value: "resolved", label: "Resolved" },
  { value: "closed", label: "Closed" },
];

const issueOptions = [
  { value: "billing", label: "Billing Issue" },
  { value: "service", label: "Service Problem" },
  { value: "technical", label: "Technical Support" },
  { value: "account", label: "Account Issue" },
  { value: "other", label: "Other" },
];

export default function SupportPage() {
  const userId = useSelector((state) => state.user.userId);
  const { data, isLoading, error, refetch } = useGetSupportQuery();
  const [createSupport] = useCreateSupportMutation();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(initialSupport);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const openCreateModal = () => {
    setForm({
      ...initialSupport,
      user_id: userId,
    });
    setModalOpen(true);
  };

  const closeModal = () => setModalOpen(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createSupport(form).unwrap();
      setSnackbar({
        open: true,
        message: "Support ticket created successfully",
        severity: "success",
      });
      closeModal();
    } catch (err) {
      const errorMessage = err?.data?.message || err?.data?.error || err?.message || "Failed to create support ticket";
      setSnackbar({
        open: true,
        message: errorMessage,
        severity: "error",
      });
    }
  };

  // Filter support tickets for the current user
  const userSupportTickets = data?.filter(support => support.user_id === userId) || [];

  return (
    <Box sx={{ mt: 4 }}>
      <div className="w-full flex justify-between">
        <Typography variant="h5" gutterBottom>
          Support Tickets
        </Typography>
        <div className="flex gap-2">
          <Button
            variant="outlined"
            color="primary"
            sx={{ mb: 2 }}
            onClick={() => refetch()}
            startIcon={<RefreshIcon />}
            loading={isLoading}
          />
          <Button
            variant="contained"
            color="primary"
            sx={{ mb: 2 }}
            onClick={openCreateModal}
            startIcon={<AddIcon />}
          >
            Create Ticket
          </Button>
        </div>
      </div>
      
      {isLoading ? (
        <CircularProgress />
      ) : error ? (
        <Alert severity="error">Failed to load support tickets</Alert>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>User ID</TableCell>
                <TableCell>Issue</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Created At</TableCell>
                <TableCell>Resolved At</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {userSupportTickets.map((support) => (
                <TableRow key={support.id}>
                  <TableCell>
                    <span className="text-blue-500">{support.id}</span>
                  </TableCell>
                  <TableCell>{support.user_id}</TableCell>
                  <TableCell>
                    {issueOptions.find(opt => opt.value === support.issue)?.label || support.issue}
                  </TableCell>
                  <TableCell>
                    <span 
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        support.status === 'resolved' ? 'bg-green-100 text-green-800' :
                        support.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                        support.status === 'open' ? 'bg-yellow-100 text-yellow-800' :
                        support.status === 'closed' ? 'bg-gray-100 text-gray-800' :
                        'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {statusOptions.find(opt => opt.value === support.status)?.label || support.status}
                    </span>
                  </TableCell>
                  <TableCell>
                    {support.created_at ? dayjs(support.created_at).format("DD MMM YYYY HH:mm") : "-"}
                  </TableCell>
                  <TableCell>
                    {support.resolved_at ? dayjs(support.resolved_at).format("DD MMM YYYY HH:mm") : "-"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog open={modalOpen} onClose={closeModal} maxWidth="sm" fullWidth>
        <DialogTitle>Create Support Ticket</DialogTitle>
        <DialogContent>
          <form 
            id="support-form" 
            onSubmit={handleSubmit}
            className="!mt-5"
          >
            <FormGroup>
              <TextField
                id="issue"
                name="issue"
                label="Issue Type"
                select
                fullWidth
                sx={{ mb: 2 }}
                value={form.issue}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
                required
              >
                {issueOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
              
              <TextField
                id="status"
                name="status"
                label="Status"
                select
                fullWidth
                sx={{ mb: 2 }}
                value={form.status}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
                required
              >
                {statusOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </FormGroup>
          </form>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeModal}>Cancel</Button>
          <Button
            type="submit"
            form="support-form"
            variant="contained"
            disabled={!form.issue || !form.status}
          >
            Create
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
