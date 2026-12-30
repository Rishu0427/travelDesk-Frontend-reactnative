import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
} from 'react-native';
import { theme } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import type { Role } from '../types';
import {
  KeyRound,
  Mail,
  Lock,
  Eye,
  EyeOff,
  RefreshCw,
  X,
  ShieldCheck,
  UserCheck,
  Sparkles,
  AlertCircle,
  ArrowLeft,
} from 'lucide-react-native';

interface ForgotPasswordModalProps {
  visible: boolean;
  initialEmail?: string;
  initialRole: Role;
  onClose: () => void;
  onSuccess: (email: string, role: Role) => void;
}

export const ForgotPasswordModal: React.FC<ForgotPasswordModalProps> = ({
  visible,
  initialEmail = '',
  initialRole,
  onClose,
  onSuccess,
}) => {
  const { sendOtp, resetPassword } = useAuth();
  const [step, setStep] = useState<'EMAIL' | 'RESET'>('EMAIL');
  const [role, setRole] = useState<Role>(initialRole === 'DRIVER' ? 'DRIVER' : 'OWNER');
  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [devOtp, setDevOtp] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setStep('EMAIL');
      setRole(initialRole === 'DRIVER' ? 'DRIVER' : 'OWNER');
      setEmail(initialEmail || '');
      setOtp('');
      setNewPassword('');
      setConfirmPassword('');
      setShowNewPassword(false);
      setShowConfirmPassword(false);
      setDevOtp(undefined);
      setError(null);
      setTimer(60);
      setCanResend(false);
    }
  }, [visible, initialEmail, initialRole]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    if (visible && step === 'RESET' && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            setCanResend(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [visible, step, timer]);

  const getPurpose = (selectedRole: Role) =>
    selectedRole === 'DRIVER' ? 'DRIVER_PASSWORD_RESET' : 'OWNER_PASSWORD_RESET';

  const handleSendCode = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setError('Email address is required.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const res = await sendOtp({
        email: cleanEmail,
        purpose: getPurpose(role),
      });
      setDevOtp(res.devOtp);
      setStep('RESET');
      setTimer(60);
      setCanResend(false);
    } catch (err: any) {
      setError(err.message || 'Failed to send password reset code.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!canResend || resending) return;
    setError(null);
    setResending(true);
    try {
      const cleanEmail = email.trim().toLowerCase();
      const res = await sendOtp({
        email: cleanEmail,
        purpose: getPurpose(role),
      });
      if (res.devOtp) {
        setDevOtp(res.devOtp);
      }
      setTimer(60);
      setCanResend(false);
      Alert.alert('Code Resent', `A new reset code has been sent to ${cleanEmail}`);
    } catch (err: any) {
      setError(err.message || 'Failed to resend reset code.');
    } finally {
      setResending(false);
    }
  };

  const handleResetPassword = async () => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanOtp = otp.trim();

    if (cleanOtp.length !== 6) {
      setError('Please enter the 6-digit verification code.');
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const res = await resetPassword({
        email: cleanEmail,
        role,
        otp: cleanOtp,
        newPassword,
      });
      onSuccess(cleanEmail, role);
      Alert.alert(
        'Password Reset Successful',
        res.message || 'Your password has been updated. Please sign in with your new password.'
      );
    } catch (err: any) {
      setError(err.message || 'Failed to reset password. Please check your code and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollCenter}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.7}>
              <X size={20} color={theme.colors.outline} />
            </TouchableOpacity>

            <View style={styles.iconCircle}>
              <KeyRound size={26} color={theme.colors.primaryContainer} />
            </View>

            <Text style={styles.title}>
              {step === 'EMAIL' ? 'Forgot Password?' : 'Reset Password'}
            </Text>
            <Text style={styles.subtitle}>
              {step === 'EMAIL'
                ? 'Enter your registered email address and we will send a 6-digit code to reset your password.'
                : 'Enter the verification code sent to your email and choose a new password.'}
            </Text>

            {error ? (
              <View style={styles.errorBanner}>
                <AlertCircle size={16} color={theme.colors.error} style={styles.errorBannerIcon} />
                <Text style={styles.errorBannerText}>{error}</Text>
              </View>
            ) : null}

            {step === 'EMAIL' ? (
              <View style={styles.formBody}>
                <Text style={styles.inputLabel}>Account Role</Text>
                <View style={styles.segmentedControl}>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    style={[styles.segmentBtn, role === 'OWNER' && styles.segmentBtnActive]}
                    onPress={() => {
                      setRole('OWNER');
                      setError(null);
                    }}
                  >
                    <ShieldCheck
                      size={16}
                      color={role === 'OWNER' ? theme.colors.onPrimary : theme.colors.onSurfaceVariant}
                    />
                    <Text style={[styles.segmentText, role === 'OWNER' && styles.segmentTextActive]}>
                      Fleet Owner
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    activeOpacity={0.8}
                    style={[styles.segmentBtn, role === 'DRIVER' && styles.segmentBtnActive]}
                    onPress={() => {
                      setRole('DRIVER');
                      setError(null);
                    }}
                  >
                    <UserCheck
                      size={16}
                      color={role === 'DRIVER' ? theme.colors.onPrimary : theme.colors.onSurfaceVariant}
                    />
                    <Text style={[styles.segmentText, role === 'DRIVER' && styles.segmentTextActive]}>
                      Driver
                    </Text>
                  </TouchableOpacity>
                </View>

                <Text style={styles.inputLabel}>
                  Registered Email Address <Text style={styles.requiredStar}>*</Text>
                </Text>
                <View style={styles.inputWrap}>
                  <Mail size={18} color={theme.colors.outline} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder={role === 'OWNER' ? 'owner@traveldesk.com' : 'driver@traveldesk.com'}
                    placeholderTextColor={theme.colors.outline}
                    value={email}
                    onChangeText={(val) => {
                      setEmail(val);
                      if (error) setError(null);
                    }}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    autoFocus
                  />
                </View>

                <TouchableOpacity
                  style={[styles.primaryBtn, loading && styles.primaryBtnDisabled]}
                  onPress={handleSendCode}
                  disabled={loading}
                  activeOpacity={0.85}
                >
                  {loading ? (
                    <ActivityIndicator size="small" color={theme.colors.onPrimary} />
                  ) : (
                    <Text style={styles.primaryBtnText}>Send Reset Code</Text>
                  )}
                </TouchableOpacity>

                <TouchableOpacity style={styles.cancelBtn} onPress={onClose} activeOpacity={0.7}>
                  <Text style={styles.cancelBtnText}>Back to Sign In</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.formBody}>
                <View style={styles.emailPill}>
                  <Mail size={14} color={theme.colors.primary} />
                  <Text style={styles.emailText} numberOfLines={1}>
                    {email.trim().toLowerCase()}
                  </Text>
                </View>

                {devOtp ? (
                  <TouchableOpacity
                    style={styles.devBanner}
                    onPress={() => setOtp(devOtp)}
                    activeOpacity={0.8}
                  >
                    <Sparkles size={14} color={theme.colors.primaryContainer} />
                    <Text style={styles.devBannerText}>
                      Dev Code: <Text style={styles.devCodeHighlight}>{devOtp}</Text>
                    </Text>
                    <View style={styles.quickFillPill}>
                      <Text style={styles.quickFillText}>Auto Fill</Text>
                    </View>
                  </TouchableOpacity>
                ) : null}

                <Text style={styles.inputLabel}>
                  6-Digit Verification Code <Text style={styles.requiredStar}>*</Text>
                </Text>
                <View style={styles.otpInputWrap}>
                  <TextInput
                    style={styles.otpInput}
                    value={otp}
                    onChangeText={(val) => {
                      setOtp(val.replace(/\D/g, '').slice(0, 6));
                      if (error) setError(null);
                    }}
                    keyboardType="number-pad"
                    maxLength={6}
                    placeholder="000000"
                    placeholderTextColor={theme.colors.outlineVariant}
                    textAlign="center"
                  />
                </View>

                <View style={styles.resendContainer}>
                  {canResend ? (
                    <TouchableOpacity
                      onPress={handleResend}
                      disabled={resending}
                      style={styles.resendBtn}
                      activeOpacity={0.7}
                    >
                      {resending ? (
                        <ActivityIndicator size="small" color={theme.colors.primaryContainer} />
                      ) : (
                        <>
                          <RefreshCw size={14} color={theme.colors.primaryContainer} />
                          <Text style={styles.resendBtnText}>Resend Code</Text>
                        </>
                      )}
                    </TouchableOpacity>
                  ) : (
                    <Text style={styles.timerText}>
                      Resend code in <Text style={styles.timerBold}>{timer}s</Text>
                    </Text>
                  )}
                </View>

                <Text style={styles.inputLabel}>
                  New Password (Min. 6 chars) <Text style={styles.requiredStar}>*</Text>
                </Text>
                <View style={styles.inputWrap}>
                  <Lock size={18} color={theme.colors.outline} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Enter new password"
                    placeholderTextColor={theme.colors.outline}
                    value={newPassword}
                    onChangeText={(val) => {
                      setNewPassword(val);
                      if (error) setError(null);
                    }}
                    secureTextEntry={!showNewPassword}
                  />
                  <TouchableOpacity
                    onPress={() => setShowNewPassword((prev) => !prev)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    {showNewPassword ? (
                      <EyeOff size={18} color={theme.colors.outline} />
                    ) : (
                      <Eye size={18} color={theme.colors.outline} />
                    )}
                  </TouchableOpacity>
                </View>

                <Text style={[styles.inputLabel, styles.fieldSpacing]}>
                  Confirm New Password <Text style={styles.requiredStar}>*</Text>
                </Text>
                <View style={styles.inputWrap}>
                  <Lock size={18} color={theme.colors.outline} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Re-enter new password"
                    placeholderTextColor={theme.colors.outline}
                    value={confirmPassword}
                    onChangeText={(val) => {
                      setConfirmPassword(val);
                      if (error) setError(null);
                    }}
                    secureTextEntry={!showConfirmPassword}
                  />
                  <TouchableOpacity
                    onPress={() => setShowConfirmPassword((prev) => !prev)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} color={theme.colors.outline} />
                    ) : (
                      <Eye size={18} color={theme.colors.outline} />
                    )}
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  style={[styles.primaryBtn, loading && styles.primaryBtnDisabled]}
                  onPress={handleResetPassword}
                  disabled={loading}
                  activeOpacity={0.85}
                >
                  {loading ? (
                    <ActivityIndicator size="small" color={theme.colors.onPrimary} />
                  ) : (
                    <Text style={styles.primaryBtnText}>Reset Password</Text>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.backStepBtn}
                  onPress={() => {
                    setStep('EMAIL');
                    setOtp('');
                    setError(null);
                  }}
                  activeOpacity={0.7}
                >
                  <ArrowLeft size={14} color={theme.colors.onSurfaceVariant} />
                  <Text style={styles.cancelBtnText}>Change Email</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  scrollCenter: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.md,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.xl,
    padding: theme.spacing.lg,
    width: '100%',
    maxWidth: 440,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
    ...theme.shadows.level2,
    position: 'relative',
  },
  closeBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    padding: 6,
    zIndex: 10,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.md,
    marginTop: 4,
  },
  title: {
    ...theme.typography.headlineSm,
    color: theme.colors.onSurface,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 6,
  },
  subtitle: {
    ...theme.typography.bodyMd,
    color: theme.colors.onSurfaceVariant,
    textAlign: 'center',
    paddingHorizontal: 6,
    marginBottom: theme.spacing.md,
    lineHeight: 19,
  },
  errorBanner: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff1f0',
    borderColor: '#ffa39e',
    borderWidth: 1,
    borderRadius: theme.radius.md,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: theme.spacing.md,
    gap: 8,
  },
  errorBannerIcon: {
    flexShrink: 0,
  },
  errorBannerText: {
    flex: 1,
    ...theme.typography.bodyMd,
    color: theme.colors.error,
    fontWeight: '500',
    fontSize: 13,
    lineHeight: 18,
  },
  formBody: {
    width: '100%',
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surfaceLow,
    borderRadius: theme.radius.md,
    padding: 4,
    marginBottom: theme.spacing.md,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: theme.radius.sm,
  },
  segmentBtnActive: {
    backgroundColor: theme.colors.primaryContainer,
    ...theme.shadows.level1,
  },
  segmentText: {
    ...theme.typography.labelMd,
    color: theme.colors.onSurfaceVariant,
  },
  segmentTextActive: {
    color: theme.colors.onPrimary,
    fontWeight: '600',
  },
  inputLabel: {
    ...theme.typography.labelMd,
    color: theme.colors.onSurface,
    fontWeight: '600',
    marginBottom: 6,
  },
  fieldSpacing: {
    marginTop: 12,
  },
  requiredStar: {
    color: theme.colors.error,
    fontWeight: '700',
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surfaceLow,
    borderRadius: theme.radius.lg,
    paddingHorizontal: 14,
    height: 48,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    ...theme.typography.bodyLg,
    color: theme.colors.onSurface,
  },
  emailPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: 8,
    backgroundColor: theme.colors.surfaceLow,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: theme.radius.full,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
    marginBottom: theme.spacing.md,
    maxWidth: '96%',
  },
  emailText: {
    ...theme.typography.labelMd,
    color: theme.colors.primary,
    fontWeight: '600',
  },
  devBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: 6,
    backgroundColor: theme.colors.primaryLight,
    borderWidth: 1,
    borderColor: theme.colors.primaryBorder,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: theme.radius.md,
    marginBottom: theme.spacing.md,
  },
  devBannerText: {
    ...theme.typography.labelMd,
    color: theme.colors.onSurface,
    fontWeight: '500',
  },
  devCodeHighlight: {
    fontWeight: '700',
    color: theme.colors.primaryContainer,
    letterSpacing: 1,
  },
  quickFillPill: {
    backgroundColor: theme.colors.primaryContainer,
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: theme.radius.full,
    marginLeft: 4,
  },
  quickFillText: {
    ...theme.typography.labelSm,
    fontSize: 10,
    color: theme.colors.onPrimary,
    fontWeight: '700',
  },
  otpInputWrap: {
    width: '100%',
    backgroundColor: theme.colors.surfaceLow,
    borderWidth: 1.5,
    borderColor: theme.colors.primaryContainer,
    borderRadius: theme.radius.lg,
    paddingVertical: 8,
    marginBottom: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpInput: {
    width: '100%',
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: 10,
    color: theme.colors.primary,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    paddingHorizontal: 16,
  },
  resendContainer: {
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  timerText: {
    ...theme.typography.bodyMd,
    color: theme.colors.onSurfaceVariant,
  },
  timerBold: {
    fontWeight: '700',
    color: theme.colors.onSurface,
  },
  resendBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  resendBtnText: {
    ...theme.typography.labelLg,
    color: theme.colors.primaryContainer,
    fontWeight: '600',
  },
  primaryBtn: {
    width: '100%',
    height: 48,
    backgroundColor: theme.colors.primaryContainer,
    borderRadius: theme.radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: theme.spacing.md,
    ...theme.shadows.level1,
  },
  primaryBtnDisabled: {
    opacity: 0.6,
  },
  primaryBtnText: {
    ...theme.typography.titleLg,
    color: theme.colors.onPrimary,
    fontWeight: '600',
  },
  cancelBtn: {
    marginTop: 12,
    paddingVertical: 6,
    alignItems: 'center',
  },
  backStepBtn: {
    marginTop: 12,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  cancelBtnText: {
    ...theme.typography.labelMd,
    color: theme.colors.onSurfaceVariant,
    fontWeight: '600',
  },
});
