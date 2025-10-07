import React, { useState } from "react";
import { useSelector } from "react-redux";
import {
  useCreateBillingMutation,
  useGetBillingByIdQuery,
  useGetBillingsByUserQuery,
  useUpdateBillingMutation,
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
  Divider,
  FormGroup,
  Grid,
  InputAdornment,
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
import ModeEditIcon from '@mui/icons-material/ModeEdit';
import RemoveRedEyeIcon from '@mui/icons-material/RemoveRedEye';
import RefreshIcon from '@mui/icons-material/Refresh';

import dayjs from "dayjs";
import { MobileDatePicker } from "@mui/x-date-pickers";

const initialBilling = {
  userId: "",
  billingId: "",
  generationDate: "",
  dueDate: "",
  serviceId: "",
  totalInvoice: 0,
  isPaid: false,
  paymentDate: null,
};

const serviceOptions = [
    {
        value: 1,
        label: "1 - Full 5GB + Min ilimitados",
        totalInvoice: 150000,
    },
    {
        value: 2,
        label: "2 - 10GB + TV local 1 decod.",
        totalInvoice: 200000,
    },
    {
        value: 3,
        label: "3 - 25GB + TV 2 decods.",
        totalInvoice: 250000,
    },
]

export default function BillingsPage() {
  const userId = useSelector((state) => state.user.userId);
  const { data, isLoading, error, refetch } = useGetBillingsByUserQuery(userId, {
    skip: !userId,
  });
  const [createBilling] = useCreateBillingMutation();
  const [updateBilling] = useUpdateBillingMutation();
  const [modalOpen, setModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState(initialBilling);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedBillingId, setSelectedBillingId] = useState(null);
  // Details modal logic
  const openDetailsModal = (billingId) => {
    setSelectedBillingId(billingId);
    setDetailsOpen(true);
  };
  const closeDetailsModal = () => {
    setDetailsOpen(false);
    setSelectedBillingId(null);
  };
  const {
    data: detailsData,
    isLoading: detailsLoading,
    error: detailsError,
  } = useGetBillingByIdQuery(selectedBillingId, { skip: !detailsOpen });

  const openCreateModal = () => {
    setForm({
      ...initialBilling,
      userId,
      generationDate: dayjs()?.format("DD MMM YYYY"),
    });
    setEditMode(false);
    setModalOpen(true);
  };
  const openEditModal = (billing) => {
    setForm({
      ...billing,
      generationDate: billing.generationDate,
      dueDate: billing.dueDate,
      paymentDate: billing.paymentDate || undefined,
    });
    setEditMode(true);
    setModalOpen(true);
  };
  const closeModal = () => setModalOpen(false);

  const handleChange = (e) => {
    console.log({e});
    const { name, value } = e.target || e;
    // default invoice by service type
    if (name === "serviceId") {
        const totalInvoice = serviceOptions.find(v => v.value == value).totalInvoice || 0
      setForm((f) => ({ 
        ...f, 
        [name]: value, 
        ["totalInvoice"]: Number(totalInvoice) 
    }));
      return;
    }
    // coerce types for number/boolean fields
    if (name === "totalInvoice") {
      setForm((f) => ({ ...f, [name]: Number(value) }));
      return;
    }
    if (name === "isPaid") {
      // value can be 'Yes' | 'No' or boolean
      const v = value === "Yes" || value === true || value === "true";
      setForm((f) => ({ ...f, isPaid: v }));
      return;
    }
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editMode) {
        await updateBilling(form).unwrap();
        setSnackbar({
          open: true,
          message: "Billing updated",
          severity: "success",
        });
      } else {
        await createBilling(form).unwrap();
        setSnackbar({
          open: true,
          message: "Billing created",
          severity: "success",
        });
      }
      closeModal();
    } catch (err) {
      const errorMessage = err?.data?.message || err?.data?.error || err?.message || "Operation failed";
      setSnackbar({
        open: true,
        message: errorMessage,
        severity: "error",
      });
    }
  };

  return (
    <Box sx={{ mt: 4 }}>
        <div className="w-full flex justify-between">
            <Typography variant="h5" gutterBottom>
                Billings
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
                    Create Billing
                </Button>
            </div>
        </div>
      {isLoading ? (
        <CircularProgress />
      ) : error ? (
        <Alert severity="error">Failed to load billings</Alert>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Billing ID</TableCell>
                <TableCell>Generation Date</TableCell>
                <TableCell>Due Date</TableCell>
                <TableCell>Service ID</TableCell>
                <TableCell>Total Invoice</TableCell>
                <TableCell>Paid</TableCell>
                <TableCell>Payment Date</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data?.map((billing) => (
                <TableRow key={billing.billingId}>
                  <TableCell>
                    <span className="text-blue-500">{billing.billingId}</span>
                  </TableCell>
                  <TableCell>
                    {dayjs(billing.generationDate)?.format("DD MMM YYYY")}
                  </TableCell>
                  <TableCell>
                    {dayjs(billing.dueDate)?.format("DD MMM YYYY")}
                  </TableCell>
                  <TableCell>{billing.serviceId}</TableCell>
                  <TableCell>{billing.totalInvoice}</TableCell>
                  <TableCell>{billing.isPaid ? "Yes" : "No"}</TableCell>
                  <TableCell>{billing.paymentDate ? dayjs(billing.paymentDate)?.format("DD MMM YYYY") : "-"}</TableCell>
                  <TableCell className="flex justify-center items-center gap-4">
                    <Button
                      size="small"
                      variant="outlined"
                      sx={{ mr: 1 }}
                      onClick={() => openEditModal(billing)}
                      startIcon={<ModeEditIcon />}
                      >
                      Edit
                    </Button>
                    <Button
                      size="small"
                      variant="contained"
                      color="info"
                      onClick={() => openDetailsModal(billing.billingId)}
                      startIcon={<RemoveRedEyeIcon />}
                    >
                      See
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      <Dialog open={modalOpen} onClose={closeModal} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editMode ? "Edit Billing" : "Create Billing"}
        </DialogTitle>
        <DialogContent>
          <form 
          id="billing-form" 
          onSubmit={handleSubmit}
          className="!mt-5"
          >
            <FormGroup>
              <MobileDatePicker
                id="generationDate"
                name="generationDate"
                label="Generation Date"
                type="date"
                fullWidth
                sx={{ mb: 2 }}
                value={dayjs(!editMode ? undefined : form.generationDate)}
                defaultValue={dayjs()}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
                disabled
              />
              <MobileDatePicker
                id="dueDate"
                name="dueDate"
                label="Due Date"
                fullWidth
                sx={{ mb: 2 }}
                value={form.dueDate ? dayjs(form.dueDate) : null}
                onChange={(value) => handleChange({name: "dueDate", value})}
                disabled={!!editMode}
              />
              <TextField
                id="serviceId"
                name="serviceId"
                label="Service ID"
                select
                fullWidth
                sx={{ mb: 2 }}
                value={form.serviceId}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
                disabled={!!editMode}
              >
                {
                    serviceOptions?.map(opt => (
                        <MenuItem value={opt.value}>{opt.label}</MenuItem>
                    ))
                }
              </TextField>
              <TextField
                id="totalInvoice"
                name="totalInvoice"
                label="Total Invoice"
                type="number"
                fullWidth
                sx={{ mb: 2 }}
                value={form.totalInvoice}
                onChange={handleChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">$</InputAdornment>
                  ),
                }}
                InputLabelProps={{ shrink: true }}
                inputProps={{ min: 1 }}
                disabled={!!editMode}
              />
              <TextField
                id="isPaid"
                name="isPaid"
                label="Paid"
                select
                fullWidth
                sx={{ mb: 2 }}
                value={form.isPaid}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
                disabled={!editMode}
              >
                <MenuItem value={true}>Yes</MenuItem>
                <MenuItem value={false}>No</MenuItem>
              </TextField>
              <MobileDatePicker
                id="paymentDate"
                name="paymentDate"
                label="payment Date"
                type="date"
                fullWidth
                sx={{ mb: 2 }}
                value={form.paymentDate ? dayjs(form.paymentDate) : null}
                onChange={(value) => handleChange({name: "paymentDate", value})}
                disabled={!editMode || !form.isPaid}
              />
            </FormGroup>
          </form>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeModal}>Cancel</Button>
          <Button
            type="submit"
            form="billing-form"
            variant="contained"
            disabled={Number(form.totalInvoice) <= 0}
          >
            {editMode ? "Update" : "Create"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Details Modal */}
      <Dialog
        open={detailsOpen}
        onClose={closeDetailsModal}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Billing & User Details</DialogTitle>
        <DialogContent>
          {detailsLoading ? (
            <CircularProgress />
          ) : detailsError ? (
            <Alert severity="error">Failed to load details</Alert>
          ) : detailsData ? (
            <Box>
              <Typography variant="h6" gutterBottom className="text-blue-600">
                Billing Details
              </Typography>
              <Grid container spacing={2} flexDirection={"column"}>
                 {Object.entries(detailsData.billing || {}).map(([key, value]) => (
                  <div 
                  key={key}
                  className="flex gap-2"
                  >
                    <Grid item xs={4}>
                      <Typography fontWeight={600}>{key}:</Typography>
                    </Grid>
                    <Grid item xs={8}>
                      <Typography className="w-full">
                        {key === "totalInvoice"
                          ? Number(value).toLocaleString("en-US", {
                              style: "currency",
                              currency: "USD",
                            })
                          : key?.includes("Date") || key?.includes("date")
                          ? value
                            ? dayjs(new Date(value))?.format("DD MMM YYYY")
                            : "No definido"
                          : value && typeof value == "object"
                          ? Object.entries(value)?.map((entry) => (
                              <div className="w-full ml-4 flex gap-[1rem]">
                                <Typography fontWeight={600}>
                                  {entry[0]}:
                                </Typography>
                                <Typography>{entry[1]}</Typography>
                              </div>
                            ))
                          : value?.toString() || "-"}
                      </Typography>
                    </Grid>
                  </div>
                ))}
              </Grid>
              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" gutterBottom className="text-blue-600">
                User Details
              </Typography>
              <Grid container spacing={2} flexDirection={"column"}>
                {Object.entries(detailsData.user || {}).map(([key, value]) => (
                  <div 
                  key={key}
                  className="flex gap-2"
                  >
                    <Grid item xs={4}>
                      <Typography fontWeight={600}>{key}:</Typography>
                    </Grid>
                    <Grid item xs={8}>
                      <Typography className="w-full">
                        {key === "totalInvoice"
                          ? Number(value).toLocaleString("en-US", {
                              style: "currency",
                              currency: "USD",
                            })
                          : key?.includes("Date") || key?.includes("date")
                          ? value
                            ? dayjs(new Date(value))?.format("DD MMM YYYY")
                            : "No definido"
                          : value && typeof value == "object"
                          ? Object.entries(value)?.map((entry) => (
                              <div className="w-full ml-4 flex gap-[1rem]">
                                <Typography fontWeight={600}>
                                  {entry[0]}:
                                </Typography>
                                <Typography>{entry[1]}</Typography>
                              </div>
                            ))
                          : value?.toString() || "-"}
                      </Typography>
                    </Grid>
                  </div>
                ))}
              </Grid>
            </Box>
          ) : null}
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDetailsModal}>Close</Button>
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
