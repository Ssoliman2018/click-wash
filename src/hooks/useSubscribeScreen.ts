import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import { useCallback } from 'react';
import { Alert } from 'react-native';

import { isReceiptStorageConfigured } from '../services/receipt-storage.service';
import type { ReceiptUploadFile } from '../services/receipt-storage.service';
import {
  getCurrentSubscription,
  getSubscriptionPayments,
} from '../services/subscriptions.service';
import {
  paymentHasReceiptUpload,
  submitSubscriptionReceiptUpload,
} from '../services/subscription-receipt.service';
import { useAuthStore } from '../store/auth.store';
import type { Subscription, SubscriptionPayment } from '../types';
import { subscriptionKeys } from './useSubscription';

export const subscribeScreenKeys = {
  root: (userId: string | undefined) => ['subscribeScreen', userId] as const,
};

export function useSubscribeScreen() {
  const userId = useAuthStore((s) => s.user?.id);
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: subscribeScreenKeys.root(userId),
    queryFn: async () => {
      if (!userId) {
        return { subscription: null as Subscription | null, payments: [] as SubscriptionPayment[] };
      }
      const sub = await getCurrentSubscription(userId);
      if (!sub.ok) throw new Error(sub.error.message);
      const pay = await getSubscriptionPayments(userId);
      if (!pay.ok) throw new Error(pay.error.message);
      return { subscription: sub.data, payments: pay.data };
    },
    enabled: Boolean(userId),
  });

  const subscription = query.data?.subscription ?? null;
  const payments = query.data?.payments ?? [];
  const latestPayment = payments[0];

  const receiptUploaded = Boolean(
    latestPayment && paymentHasReceiptUpload(latestPayment.receipt_metadata),
  );

  const isSubscribed = subscription?.status === 'active';
  const awaitingAdminActivation =
    subscription?.status === 'trialing' && receiptUploaded;

  const uploadMutation = useMutation({
    mutationFn: async (file: ReceiptUploadFile) => {
      if (!userId) throw new Error('Sign in to upload a receipt.');
      const result = await submitSubscriptionReceiptUpload(userId, file);
      if (!result.ok) throw new Error(result.error.message);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: subscribeScreenKeys.root(userId) });
      if (userId) {
        void queryClient.invalidateQueries({ queryKey: subscriptionKeys.current(userId) });
        void queryClient.invalidateQueries({ queryKey: subscriptionKeys.payments(userId) });
      }
    },
  });

  const pickAndUploadReceipt = useCallback(async () => {
    if (!userId) {
      Alert.alert('Sign in required', 'Create an account or sign in to subscribe.');
      return;
    }
    if (!isReceiptStorageConfigured()) {
      Alert.alert(
        'Receipt upload unavailable',
        'Set EXPO_PUBLIC_SUPABASE_RECEIPT_BUCKET in your environment (e.g. receipt-uploads) to match your Supabase storage bucket.',
      );
      return;
    }

    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        'Permission needed',
        'Allow photo library access so you can upload your transfer receipt.',
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: false,
      quality: 0.85,
    });

    if (result.canceled) return;

    const asset = result.assets[0];
    try {
      await uploadMutation.mutateAsync({
        source: 'uri',
        uri: asset.uri,
        mimeType: asset.mimeType ?? 'image/jpeg',
        name: asset.fileName ?? 'receipt.jpg',
      });
      Alert.alert(
        'Receipt received',
        'Thank you. Your subscription is waiting for activation from our team. You will have full access once your payment is verified.',
      );
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Upload failed.';
      Alert.alert('Could not upload', msg);
    }
  }, [userId, uploadMutation]);

  return {
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    refetch: query.refetch,
    isSubscribed,
    awaitingAdminActivation,
    subscription,
    latestPayment,
    pickAndUploadReceipt,
    isUploading: uploadMutation.isPending,
  };
}
