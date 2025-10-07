import { configureStore } from '@reduxjs/toolkit';
import { api } from '../features/api/apiSlice';
import { gatewayApi } from '../features/gateway/gatewayAPI'
import userReducer from './userSlice'

const store = configureStore({
  reducer: {
    [api.reducerPath]: api.reducer,
    [gatewayApi.reducerPath]: gatewayApi.reducer,
    user: userReducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(api.middleware, gatewayApi.middleware),
});

export default store;
