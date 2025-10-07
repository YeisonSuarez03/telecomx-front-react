import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import axios from '../../lib/axios'

// We will use fetchBaseQuery for the RTK hooks that use fetch, but implement a custom baseQuery using axios for convenience
const baseUrl = import.meta.env.VITE_API_GATEWAY_URL || process.env.VITE_API_GATEWAY_URL || ''

export const gatewayApi = createApi({
  reducerPath: 'gatewayApi',
  baseQuery: fetchBaseQuery({ baseUrl }),
  tagTypes: ['Billings', 'Provisioning', 'Support', 'Portability'],
  endpoints: (builder) => ({
    getUsers: builder.query({ query: () => '/users/' }),
    getUserById: builder.query({
      query: (id) => `/users/${id}`
    }),
    getBillings: builder.query({ query: () => '/billings/' }),
    getBillingsByUser: builder.query({
      query: (userId) => `/billings/user/${userId}`,
      providesTags: (result, error, userId) => [{ type: 'Billings', id: userId }]
    }),
    getBillingById: builder.query({
      query: (billingId) => `/billings/${billingId}`,
      providesTags: (result, error, billingId) => [{ type: 'Billings', id: billingId }]
    }),
    createBilling: builder.mutation({
      async queryFn(arg) {
        try {
          const res = await axios.post('/billings/', arg)
          return { data: res.data }
        } catch (err) {
          return { error: { status: err.response?.status, data: err.response?.data || err.message } }
        }
      },
      invalidatesTags: (result, error, arg) => [{ type: 'Billings', id: arg.userId }]
    }),
    updateBilling: builder.mutation({
      async queryFn(arg) {
        try {
          const res = await axios.put(`/billings/${arg?.billingId}`, arg)
          return { data: res.data }
        } catch (err) {
          return { error: { status: err.response?.status, data: err.response?.data || err.message } }
        }
      },
      invalidatesTags: (result, error, arg) => [{ type: 'Billings', id: arg.billingId }, { type: 'Billings', id: arg.userId }]
    }),
    getProvisioning: builder.query({ 
      query: () => ({
        url: '/provisioning',
        headers: {
          'Content-Type': 'application/json'
        }
      }),
      providesTags: ['Provisioning']
    }),
    getPortability: builder.query({ 
      query: () => ({
        url: '/portability',
        headers: {
          'Content-Type': 'application/json'
        }
      }),
      providesTags: ['Portability']
    }),
    getSupport: builder.query({ 
      query: () => ({
        url: '/support',
        headers: {
          'Content-Type': 'application/json'
        }
      }),
      providesTags: ['Support']
    }),
    // create user using axios so we can post a JSON body easily
    createUser: builder.mutation({
      async queryFn(arg) {
        try {
          const res = await axios.post('/users/', arg)
          return { data: res.data }
        } catch (err) {
          return { error: { status: err.response?.status, data: err.response?.data || err.message } }
        }
      }
    }),
    updateUser: builder.mutation({
      async queryFn({ id, ...fields }) {
        try {
          const res = await axios.put(`/users/${id}`, fields)
          return { data: res.data }
        } catch (err) {
          return { error: { status: err.response?.status, data: err.response?.data || err.message } }
        }
      }
    }),
    createProvisioning: builder.mutation({
      async queryFn(arg) {
        try {
          const res = await axios.post('/provisioning', arg)
          return { data: res.data }
        } catch (err) {
          return { error: { status: err.response?.status, data: err.response?.data || err.message } }
        }
      },
      invalidatesTags: ['Provisioning']
    }),
    createSupport: builder.mutation({
      async queryFn(arg) {
        try {
          const res = await axios.post('/support', arg)
          return { data: res.data }
        } catch (err) {
          return { error: { status: err.response?.status, data: err.response?.data || err.message } }
        }
      },
      invalidatesTags: ['Support']
    }),
    createPortability: builder.mutation({
      async queryFn(arg) {
        try {
          const res = await axios.post('/portability', arg)
          return { data: res.data }
        } catch (err) {
          return { error: { status: err.response?.status, data: err.response?.data || err.message } }
        }
      },
      invalidatesTags: ['Portability']
    }),
    suspendUser: builder.mutation({
      async queryFn(userId) {
        try {
          const res = await axios.post(`/users/${userId}/suspend/`)
          return { data: res.data }
        } catch (err) {
          return { error: { status: err.response?.status, data: err.response?.data || err.message } }
        }
      }
    }),
    reactivateUser: builder.mutation({
      async queryFn(userId) {
        try {
          const res = await axios.post(`/users/${userId}/reactivate/`)
          return { data: res.data }
        } catch (err) {
          return { error: { status: err.response?.status, data: err.response?.data || err.message } }
        }
      }
    })
  }),
})

export const {
  useGetUsersQuery,
  useGetBillingsQuery,
  useGetBillingsByUserQuery,
  useGetBillingByIdQuery,
  useCreateBillingMutation,
  useUpdateBillingMutation,
  useGetProvisioningQuery,
  useGetPortabilityQuery,
  useGetSupportQuery,
  useCreateUserMutation,
  useGetUserByIdQuery,
  useUpdateUserMutation,
  useCreateProvisioningMutation,
  useCreateSupportMutation,
  useCreatePortabilityMutation,
  useSuspendUserMutation,
  useReactivateUserMutation
} = gatewayApi
