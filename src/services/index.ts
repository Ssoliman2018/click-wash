/**
 * API and domain services (Supabase, REST, etc.).
 */

export {
  getCurrentSession,
  sendOtp,
  signInWithEmailPassword,
  signOut,
  signUpWithEmail,
  verifyOtp,
} from './auth.service';
export {
  getProfile,
  saveProfileDisplayName,
  upsertOnboardingProfile,
} from './profiles.service';
export type {
  ProfileResult,
  ProfilesServiceError,
  SaveProfileNameResult,
  UpsertOnboardingResult,
} from './profiles.service';
export type {
  AuthServiceError,
  GetCurrentSessionResult,
  SendOtpResult,
  SignOutResult,
  SignUpResult,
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
  createSubscriptionPayment,
  getCurrentSubscription,
  getFirstActivePlan,
  getSubscriptionPayments,
  uploadPaymentReceipt,
} from './subscriptions.service';
export {
  ensurePendingWalletCheckout,
  paymentHasReceiptUpload,
  submitSubscriptionReceiptUpload,
} from './subscription-receipt.service';
export type {
  CreateSubscriptionPaymentResult,
  CreateSubscriptionPayload,
  CreateSubscriptionResult,
  GetCurrentSubscriptionResult,
  GetFirstActivePlanResult,
  ListSubscriptionPaymentsResult,
  SubscriptionsServiceError,
  SubscriptionPlanRow,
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
export {
  isVehiclePhotoStorageConfigured,
  uploadVehicleSideImage,
} from './vehicle-photo.service';
export type {
  VehicleImageUploadFile,
  VehicleImageUploadResult,
  VehiclePhotoError,
} from './vehicle-photo.service';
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
