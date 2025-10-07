import React, { useState } from "react";
import { useSelector } from "react-redux";
import {
  useCreatePortabilityMutation,
  useGetPortabilityQuery,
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

const initialPortability = {
  userId: "",
  currentOperator: "",
  operatorInfo: "",
  currentStatus: "",
  details: {
    number: "",
    region: "",
    plan_type: "",
    authorization_code: ""
  }
};

const statusOptions = [
  { value: "Requested", label: "Requested" },
  { value: "In Progress", label: "In Progress" },
  { value: "Completed", label: "Completed" },
  { value: "Rejected", label: "Rejected" },
  { value: "Cancelled", label: "Cancelled" },
];

const operatorOptions = [
  { value: "OperatorA", label: "Operator A" },
  { value: "OperatorB", label: "Operator B" },
  { value: "OperatorC", label: "Operator C" },
  { value: "Movistar", label: "Movistar" },
  { value: "Claro", label: "Claro" },
  { value: "Tigo", label: "Tigo" },
];

const regionOptions = [
  { value: "Bogota", label: "Bogotá" },
  { value: "Medellin", label: "Medellín" },
  { value: "Cali", label: "Cali" },
  { value: "Barranquilla", label: "Barranquilla" },
  { value: "Cartagena", label: "Cartagena" },
];

const planTypeOptions = [
  { value: "Prepaid", label: "Prepaid" },
  { value: "Postpaid", label: "Postpaid" },
];

export default function PortabilityPage() {
  const userId = useSelector((state) => state.user.userId);
  const phone = useSelector((state) => state.user.phone);
  const { data, isLoading, error, refetch } = useGetPortabilityQuery();
  const [createPortability] = useCreatePortabilityMutation();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(initialPortability);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const openCreateModal = () => {
    // Auto-complete phone number if available
    const fullPhoneNumber = phone?.codeNumber && phone?.phoneNumber 
      ? `${phone.codeNumber}${phone.phoneNumber}` 
      : '';
    
    setForm({
      ...initialPortability,
      userId,
      details: {
        ...initialPortability.details,
        number: fullPhoneNumber
      }
    });
    setModalOpen(true);
  };

  const closeModal = () => setModalOpen(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.startsWith('details.')) {
      const detailField = name.split('.')[1];
      setForm((f) => ({
        ...f,
        details: {
          ...f.details,
          [detailField]: value
        }
      }));
    } else {
      setForm((f) => ({ ...f, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createPortability({
        ...form,
        details: {
            ...form.details,
            notes: `${form.details.region} - ${form.details.plan_type} - ${form.details.authorization_code}`
        }
    }).unwrap();
      setSnackbar({
        open: true,
        message: "Portability request created successfully",
        severity: "success",
      });
      closeModal();
    } catch (err) {
      const errorMessage = err?.data?.message || err?.data?.error || err?.message || "Failed to create portability request";
      setSnackbar({
        open: true,
        message: errorMessage,
        severity: "error",
      });
    }
  };

  // Filter portability requests for the current user
  const userPortabilityRequests = data?.filter(portability => portability.userID === userId) || [];

  return (
    <Box sx={{ mt: 4 }}>
      <div className="w-full flex justify-between">
        <Typography variant="h5" gutterBottom>
          Portability Requests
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
            Create Request
          </Button>
        </div>
      </div>
      
      {isLoading ? (
        <CircularProgress />
      ) : error ? (
        <Alert severity="error">Failed to load portability requests</Alert>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>User ID</TableCell>
                <TableCell>Requested Operator</TableCell>
                <TableCell>Phone Number</TableCell>
                <TableCell>Details</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {userPortabilityRequests.map((portability) => (
                <TableRow key={portability.id}>
                  <TableCell>
                    <span className="text-blue-500">{portability.id}</span>
                  </TableCell>
                  <TableCell>{portability.userID}</TableCell>
                  <TableCell>
                    {operatorOptions.find(opt => opt.value === portability.operatorInfo)?.label || portability.operatorInfo}
                  </TableCell>
                  <TableCell>{portability.details?.number || "-"}</TableCell>
                  <TableCell>{portability.details?.notes || "-"}</TableCell>
                  <TableCell>
                    <span 
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        portability.currentStatus === 'Completed' ? 'bg-green-100 text-green-800' :
                        portability.currentStatus === 'In Progress' ? 'bg-blue-100 text-blue-800' :
                        portability.currentStatus === 'Requested' ? 'bg-yellow-100 text-yellow-800' :
                        portability.currentStatus === 'Rejected' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {portability.currentStatus}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog open={modalOpen} onClose={closeModal} maxWidth="md" fullWidth>
        <DialogTitle>Create Portability Request</DialogTitle>
        <DialogContent>
          <form 
            id="portability-form" 
            onSubmit={handleSubmit}
            className="!mt-5"
          >
            <FormGroup>
              <TextField
                id="currentOperator"
                name="currentOperator"
                label="Current Operator"
                select
                fullWidth
                sx={{ mb: 2 }}
                value={form.currentOperator}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
                required
              >
                {operatorOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                id="operatorInfo"
                name="operatorInfo"
                label="Requested Operator"
                select
                fullWidth
                sx={{ mb: 2 }}
                value={form.operatorInfo}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
                required
              >
                {operatorOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                id="currentStatus"
                name="currentStatus"
                label="Status"
                select
                fullWidth
                sx={{ mb: 2 }}
                value={form.currentStatus}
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

              <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>Details</Typography>

              <TextField
                id="details.number"
                name="details.number"
                label="Phone Number"
                fullWidth
                sx={{ mb: 2 }}
                value={form.details.number}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
                required
                placeholder="e.g., 3001234567"
                helperText={phone?.codeNumber && phone?.phoneNumber ? "Auto-completed from your profile" : ""}
                color={phone?.codeNumber && phone?.phoneNumber ? "success" : "primary"}
              />

              <TextField
                id="details.region"
                name="details.region"
                label="Region"
                select
                fullWidth
                sx={{ mb: 2 }}
                value={form.details.region}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
                required
              >
                {regionOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                id="details.plan_type"
                name="details.plan_type"
                label="Plan Type"
                select
                fullWidth
                sx={{ mb: 2 }}
                value={form.details.plan_type}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
                required
              >
                {planTypeOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                id="details.authorization_code"
                name="details.authorization_code"
                label="Authorization Code"
                fullWidth
                sx={{ mb: 2 }}
                value={form.details.authorization_code}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
                required
                placeholder="e.g., AUTH123"
              />
            </FormGroup>
          </form>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeModal}>Cancel</Button>
          <Button
            type="submit"
            form="portability-form"
            variant="contained"
            disabled={!form.currentOperator || !form.operatorInfo || !form.currentStatus || !form.details.number || !form.details.region || !form.details.plan_type || !form.details.authorization_code}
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
