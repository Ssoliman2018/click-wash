/**
 * API and domain services (Supabase, REST, etc.).
 */

export {
  getCurrentSession,
  sendOtp,
  signOut,
  verifyOtp,
} from './auth.service';
export type {
  AuthServiceError,
  GetCurrentSessionResult,
  SendOtpResult,
  SignOutResult,
  VerifyOtpResult,
} from './auth.service';

export {
  createRequest,
  getRequestById,
  getRequests,
  updateRequestStatus,
} from './requests.service';
export type {
  CreateServiceRequestPayload,
  CreateServiceRequestResult,
  ListServiceRequestsResult,
  RequestsServiceError,
  ServiceRequestByIdResult,
  UpdateRequestStatusResult,
} from './requests.service';

export {
  createSubscription,
  getCurrentSubscription,
  getSubscriptionPayments,
  uploadPaymentReceipt,
} from './subscriptions.service';
export type {
  CreateSubscriptionPayload,
  CreateSubscriptionResult,
  GetCurrentSubscriptionResult,
  ListSubscriptionPaymentsResult,
  SubscriptionsServiceError,
  UploadPaymentReceiptInput,
  UploadPaymentReceiptResult,
} from './subscriptions.service';

export {
  getPublicOrSignedUrl,
  isReceiptStorageConfigured,
  uploadReceipt,
} from './receipt-storage.service';
export type {
  ReceiptResolvedUrl,
  ReceiptStorageError,
  ReceiptUploadContext,
  ReceiptUploadFile,
  ReceiptUploadResult,
  ReceiptUploadSuccess,
  ReceiptUrlAccess,
} from './receipt-storage.service';

export {
  createVehicle,
  deleteVehicle,
  getVehicleById,
  getVehicles,
  updateVehicle,
} from './vehicles.service';
export type {
  CreateVehiclePayload,
  CreateVehicleResult,
  DeleteVehicleResult,
  ListVehiclesResult,
  UpdateVehiclePayload,
  UpdateVehicleResult,
  VehicleByIdResult,
  VehiclesServiceError,
} from './vehicles.service';
