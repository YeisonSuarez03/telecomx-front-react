import React, { useState } from "react";
import { useSelector } from "react-redux";
import {
  useCreateProvisioningMutation,
  useGetProvisioningQuery,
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

const initialProvisioning = {
  userId: "",
  serviceName: "",
  status: "",
};

const statusOptions = [
  { value: "pending", label: "Pending" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "failed", label: "Failed" },
  { value: "cancelled", label: "Cancelled" },
];

const serviceNameOptions = [
  { value: "internet", label: "Internet Service" },
  { value: "phone", label: "Phone Service" },
  { value: "tv", label: "TV Service" },
  { value: "bundle", label: "Bundle Package" },
];

export default function ProvisioningPage() {
  const userId = useSelector((state) => state.user.userId);
  const { data, isLoading, error, refetch } = useGetProvisioningQuery();
  const [createProvisioning] = useCreateProvisioningMutation();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(initialProvisioning);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const openCreateModal = () => {
    setForm({
      ...initialProvisioning,
      userId,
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
      await createProvisioning(form).unwrap();
      setSnackbar({
        open: true,
        message: "Provisioning created successfully",
        severity: "success",
      });
      closeModal();
    } catch (err) {
      const errorMessage = err?.data?.message || err?.data?.error || err?.message || "Failed to create provisioning";
      setSnackbar({
        open: true,
        message: errorMessage,
        severity: "error",
      });
    }
  };

  // Filter provisionings for the current user
  const userProvisionings = data?.filter(provisioning => provisioning.userId === userId) || [];

  return (
    <Box sx={{ mt: 4 }}>
      <div className="w-full flex justify-between">
        <Typography variant="h5" gutterBottom>
          Provisioning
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
            Create
          </Button>
        </div>
      </div>
      
      {isLoading ? (
        <CircularProgress />
      ) : error ? (
        <Alert severity="error">Failed to load provisioning data</Alert>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>User ID</TableCell>
                <TableCell>Service Name</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Created At</TableCell>
                <TableCell>Last Updated At</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {userProvisionings.map((provisioning) => (
                <TableRow key={provisioning.id}>
                  <TableCell>
                    <span className="text-blue-500">{provisioning.id}</span>
                  </TableCell>
                  <TableCell>{provisioning.userId}</TableCell>
                  <TableCell>
                    {serviceNameOptions.find(opt => opt.value === provisioning.serviceName)?.label || provisioning.serviceName}
                  </TableCell>
                  <TableCell>
                    <span 
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        provisioning.status === 'completed' ? 'bg-green-100 text-green-800' :
                        (provisioning.status === 'in_progress' || provisioning.status === 'Active') ? 'bg-blue-100 text-blue-800' :
                        provisioning.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        (provisioning.status === 'failed' || provisioning.status === 'Suspended') ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {statusOptions.find(opt => opt.value === provisioning.status)?.label || provisioning.status}
                    </span>
                  </TableCell>
                  <TableCell>
                    {provisioning.createdAt ? dayjs(provisioning.createdAt).format("DD MMM YYYY HH:mm") : "-"}
                  </TableCell>
                  <TableCell>
                    {provisioning.lastUpdatedAt ? dayjs(provisioning.lastUpdatedAt).format("DD MMM YYYY HH:mm") : "-"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog open={modalOpen} onClose={closeModal} maxWidth="sm" fullWidth>
        <DialogTitle>Create Provisioning</DialogTitle>
        <DialogContent>
          <form 
            id="provisioning-form" 
            onSubmit={handleSubmit}
            className="!mt-5"
          >
            <FormGroup>
              <TextField
                id="serviceName"
                name="serviceName"
                label="Service Name"
                select
                fullWidth
                sx={{ mb: 2 }}
                value={form.serviceName}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
                required
              >
                {serviceNameOptions.map((option) => (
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
            form="provisioning-form"
            variant="contained"
            disabled={!form.serviceName || !form.status}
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
