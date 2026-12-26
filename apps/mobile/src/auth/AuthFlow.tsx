import Ionicons from "@expo/vector-icons/Ionicons";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Image,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Brand, BrandReveal } from "../a2ui/Brand";
import { brandCopy } from "../brand/copy";
import { getFeatureVisual } from "../visualAssets";
import { languageOptions } from "../i18n";
import { alpha, radius, spacing, typography, type Palette } from "../theme";
import { useTheme, useThemedStyles } from "../themeContext";
import { AuthView, Language } from "../types";
import { isValidEmail, isValidPassword } from "./localAuth";
import { nilazaLegalUrlFor } from "../runtimeConfig";
import type { GoogleSignInOutcome } from "./googleSignIn";

declare const require: (path: string) => number;

const welcomeBackground = getFeatureVisual("open-reflection-welcome");


type AuthCopy = {
  welcomePromise: string;
  beginJourney: string;
  returning: string;
  signInHint: string;
  signInTitle: string;
  signInBody: string;
  signUpTitle: string;
  signUpBody: string;
  name: string;
  namePlaceholder: string;
  email: string;
  emailPlaceholder: string;
  password: string;
  createAccount: string;
  continue: string;
  continuing: string;
  creating: string;
  forgotPassword: string;
  forgotPasswordTitle: string;
  forgotPasswordBody: string;
  sendResetLink: string;
  resettingPassword: string;
  or: string;
  passwordPlaceholder: string;
  previewNoAccount: string;
  googleContinue: string;
  googleOpening: string;
  googleNetwork: string;
  googlePlayServices: string;
  googleUnavailable: string;
  newToNilaza: string;
  alreadyHaveProfile: string;
  signIn: string;
  termsLeadContinue: string;
  termsLeadSignUp: string;
  terms: string;
  privacy: string;
  and: string;
  missingName: string;
  invalidEmail: string;
  shortPassword: string;
  resetPasswordEmailRequired: string;
  resetPasswordSent: string;
  adultConfirm: string;
  adultRequired: string;
  confirmationTitle: string;
  confirmationBody: (email: string) => string;
  resendConfirmation: string;
  resendingConfirmation: string;
  confirmationResent: string;
  confirmationResendError: string;
  continueToSignIn: string;
  back: string;
};

const authCopy: Record<"vi" | "en", AuthCopy> = {
  vi: {
    welcomePromise: "Hành trình qua trí tuệ cổ xưa và những chiêm nghiệm hiện đại của bạn bắt đầu từ đây.",
    beginJourney: "Bắt đầu hành trình",
    returning: "Tôi đã từng ở đây",
    signInHint: "Đăng nhập",
    signInTitle: "Chào mừng trở lại",
    signInBody: "Nhật ký, lá số và các trải bài đã lưu vẫn chờ bạn.",
    signUpTitle: "Tạo hồ sơ của bạn",
    signUpBody: "Bắt đầu hành trình khám phá bản thân.",
    name: "Tên",
    namePlaceholder: "Người lữ hành",
    email: "Email",
    emailPlaceholder: "ban@email.com",
    password: "Mật khẩu",
    createAccount: "Tạo tài khoản",
    continue: "Tiếp tục",
    continuing: "Đang tiếp tục...",
    creating: "Đang tạo hồ sơ...",
    forgotPassword: "Quên mật khẩu?",
    forgotPasswordTitle: "Đặt lại mật khẩu",
    forgotPasswordBody: "Nhập email để Nilaza gửi cho bạn liên kết đặt lại mật khẩu.",
    sendResetLink: "Gửi liên kết đặt lại mật khẩu",
    resettingPassword: "Đang gửi...",
    or: "hoặc",
    passwordPlaceholder: "Ít nhất 8 ký tự",
    previewNoAccount: "Xem trước nội dung, chưa cần đăng nhập",
    googleContinue: "Tiếp tục với Google",
    googleOpening: "Đang mở Google…",
    googleNetwork: "Chưa kết nối được. Kiểm tra mạng rồi bấm lại nút Google nhé.",
    googlePlayServices: "Máy này chưa dùng được đăng nhập Google (Google Play chưa có hoặc cần cập nhật). Bạn đăng nhập bằng email ở trên nhé.",
    googleUnavailable: "Chưa đăng nhập được bằng Google. Bạn thử lại sau hoặc dùng email.",
    newToNilaza: "Chưa có tài khoản?",
    alreadyHaveProfile: "Đã có tài khoản?",
    signIn: "Đăng nhập",
    termsLeadContinue: "Tiếp tục nghĩa là bạn từ 18 tuổi và đồng ý với",
    termsLeadSignUp: "Khi đăng ký, bạn đồng ý với",
    terms: "Điều khoản",
    privacy: "Chính sách riêng tư",
    and: "và",
    missingName: "Hãy nhập tên bạn muốn Nilaza gọi.",
    invalidEmail: "Hãy nhập một địa chỉ email hợp lệ.",
    shortPassword: "Mật khẩu cần có ít nhất 8 ký tự.",
    resetPasswordEmailRequired: "Nhập email của bạn để Nilaza gửi liên kết đặt lại mật khẩu.",
    resetPasswordSent: "Nếu email này có tài khoản Nilaza, liên kết đặt lại mật khẩu sẽ được gửi đến hộp thư của bạn.",
    adultConfirm: "Tôi xác nhận mình từ 18 tuổi trở lên.",
    adultRequired: "Nilaza dành cho người từ 18 tuổi trở lên. Hãy xác nhận để tạo tài khoản.",
    confirmationTitle: "Kiểm tra email của bạn",
    confirmationBody: (email) => `Nếu ${email} chưa có tài khoản được xác nhận, bạn sẽ nhận được liên kết xác nhận. Hãy kiểm tra hộp thư và mục Spam. Nếu đã xác nhận tài khoản, hãy đăng nhập hoặc đặt lại mật khẩu bên dưới.`,
    resendConfirmation: "Gửi lại email xác nhận",
    resendingConfirmation: "Đang gửi lại...",
    confirmationResent: "Đã nhận yêu cầu gửi lại. Thư xác nhận chỉ được gửi nếu tài khoản còn chờ xác nhận email.",
    confirmationResendError: "Không thể gửi lại email lúc này. Hãy thử lại sau ít phút.",
    continueToSignIn: "Quay lại đăng nhập",
    back: "Quay lại"
  },
  en: {
    welcomePromise: "Your journey through ancient wisdom and modern reflection begins here.",
    beginJourney: "Begin Your Journey",
    returning: "I Have Been Here Before",
    signInHint: "Sign In",
    signInTitle: "Welcome back",
    signInBody: "Your Journal, charts and saved readings are waiting for you.",
    signUpTitle: "Create Your Profile",
    signUpBody: "Begin your journey of self-discovery.",
    name: "Name",
    namePlaceholder: "Celestial Wanderer",
    email: "Email Address",
    emailPlaceholder: "your@essence.com",
    password: "Password",
    createAccount: "Create Account",
    continue: "Continue",
    continuing: "Continuing...",
    creating: "Creating profile...",
    forgotPassword: "Forgot password?",
    forgotPasswordTitle: "Reset your password",
    forgotPasswordBody: "Enter your email and Nilaza will send you a password reset link.",
    sendResetLink: "Send reset link",
    resettingPassword: "Sending...",
    or: "or",
    passwordPlaceholder: "At least 8 characters",
    previewNoAccount: "Preview the content without signing in",
    googleContinue: "Continue with Google",
    googleOpening: "Opening Google…",
    googleNetwork: "Could not connect. Check your network, then tap the Google button again.",
    googlePlayServices: "This phone cannot use Google sign-in yet (Google Play is missing or needs an update). Please sign in with email above.",
    googleUnavailable: "Could not sign in with Google. Try again later or use email.",
    newToNilaza: "New to Nilaza?",
    alreadyHaveProfile: "Already have an account?",
    signIn: "Sign In",
    termsLeadContinue: "By continuing, you confirm you are 18 or older and agree to our",
    termsLeadSignUp: "By signing up, you agree to our",
    terms: "Terms of Service",
    privacy: "Privacy Policy",
    and: "and",
    missingName: "Enter the name you would like Nilaza to use.",
    invalidEmail: "Enter a valid email address.",
    shortPassword: "Password must be at least 8 characters.",
    resetPasswordEmailRequired: "Enter your email so Nilaza can send a password reset link.",
    resetPasswordSent: "If this email has a Nilaza account, a password reset link will be sent to your inbox.",
    adultConfirm: "I confirm that I am 18 or older.",
    adultRequired: "Nilaza is for people aged 18 and over. Please confirm to create an account.",
    confirmationTitle: "Check your email",
    confirmationBody: (email) => `If ${email} does not already have a confirmed account, you will receive a confirmation link. Check your inbox and spam folder. If you have already confirmed your account, sign in or reset your password below.`,
    resendConfirmation: "Resend confirmation email",
    resendingConfirmation: "Resending...",
    confirmationResent: "Resend request received. A confirmation email is only sent if the account is still awaiting email confirmation.",
    confirmationResendError: "We could not resend the email right now. Please try again in a few minutes.",
    continueToSignIn: "Return to sign in",
    back: "Go back"
  }
};

// Sign-in and sign-up follow the approved SignIn board (canvas "Thiết kế lại Tarot & Astrology", row 4)
// and its Google states (row 14, 29/11/2026): email form first, then "hoặc", then Google.
const boardFor = (colors: Palette) => ({
  background: colors.charcoal,
  ivory: colors.ivory,
  label: colors.textBody,
  lead: colors.textSoft,
  faint: colors.textFaint,
  field: colors.cardDark,
  border: alpha(colors.ivory, 0.2),
  line: alpha(colors.ivory, 0.12),
  alertBorder: alpha(colors.gold, 0.45)
} as const);

type GoogleMessage = { kind: "alert" | "info"; text: string };

export type SignUpOutcome = "pending-email-confirmation" | void;

export type AuthFlowProps = {
  view: AuthView;
  language: Language;
  onViewChange: (view: AuthView) => void;
  onLanguageChange: (language: Language) => void;
  onSignIn: (email: string, password: string) => Promise<void> | void;
  onSignUp: (name: string, email: string, password: string) => Promise<SignUpOutcome> | SignUpOutcome;
  onResendConfirmation?: (email: string) => Promise<void> | void;
  onForgotPassword: (email: string) => Promise<void> | void;
  onContinueAsGuest?: () => void;
  /** Opens the static guest preview (78 cards, 12 signs) without an account. */
  onPreview?: () => void;
  /** Present only where Google sign-in works (Android build with a Web client ID); otherwise no button. */
  onGoogleSignIn?: () => Promise<GoogleSignInOutcome>;
};

function useEntrance(view: AuthView) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(14)).current;

  useEffect(() => {
    opacity.setValue(0);
    translateY.setValue(14);
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 520, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 520, useNativeDriver: true })
    ]).start();
  }, [opacity, translateY, view]);

  return { opacity, transform: [{ translateY }] };
}

function LanguageMenu({ language, onChange }: { language: Language; onChange: (language: Language) => void }) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const [open, setOpen] = useState(false);
  const currentLanguage = languageOptions.find((item) => item.code === language) ?? languageOptions[0];
  const comingSoon = language === "vi" ? "Sắp ra mắt" : "Coming soon";

  return (
    <View style={styles.languageMenu}>
      <Pressable
        hitSlop={2}
        accessibilityLabel={language === "vi" ? `Ngôn ngữ: ${currentLanguage.viLabel}` : `Language: ${currentLanguage.label}`}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen((current) => !current)}
        style={({ pressed }) => [styles.languageTrigger, pressed && styles.controlPressed]}
      >
        <LanguageFlag code={currentLanguage.code} />
        <Text numberOfLines={1} style={styles.languageTriggerText}>{currentLanguage.nativeLabel}</Text>
        <Ionicons name={open ? "chevron-up" : "chevron-down"} size={15} color={colors.moon} style={styles.languageTriggerChevron} />
      </Pressable>

      {open ? (
        <View accessibilityLabel={language === "vi" ? "Lựa chọn ngôn ngữ" : "Language options"} style={styles.languageDropdown}>
          {languageOptions.map((item) => (
            <Pressable
              key={item.code}
              accessibilityLabel={`${language === "vi" ? item.viLabel : item.label}${item.enabled ? "" : `, ${comingSoon}`}`}
              accessibilityRole="button"
              accessibilityState={{ disabled: !item.enabled, selected: language === item.code }}
              disabled={!item.enabled}
              onPress={() => {
                onChange(item.code);
                setOpen(false);
              }}
              style={({ pressed }) => [
                styles.languageDropdownItem,
                language === item.code && styles.languageDropdownItemActive,
                !item.enabled && styles.languageDropdownItemDisabled,
                pressed && item.enabled && styles.controlPressed
              ]}
            >
              <LanguageFlag code={item.code} disabled={!item.enabled} />
              <View style={styles.languageDropdownLabel}>
                <Text style={[styles.languageNativeText, !item.enabled && styles.languageDisabledText]}>{item.nativeLabel}</Text>
                <Text style={[styles.languageEnglishText, !item.enabled && styles.languageDisabledText]}>{language === "vi" ? item.viLabel : item.label}</Text>
              </View>
              {item.enabled ? (
                language === item.code ? <Ionicons name="checkmark" size={18} color={colors.gold} /> : null
              ) : (
                <Text style={styles.languageSoonText}>{comingSoon}</Text>
              )}
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

function LanguageFlag({ code, disabled = false }: { code: Language; disabled?: boolean }) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  if (code === "en") {
    return (
      <View style={[styles.languageFlag, disabled && styles.languageFlagDisabled]}>
        <Ionicons name="globe-outline" size={16} color={colors.gold} />
      </View>
    );
  }

  return (
    <View
      style={[
        styles.languageFlag,
        code === "vi" && styles.languageFlagVi,
        code === "zh-Hans" && styles.languageFlagZh,
        code === "ja" && styles.languageFlagJa,
        code === "ko" && styles.languageFlagKo,
        disabled && styles.languageFlagDisabled
      ]}
    >
      {code === "vi" ? <Ionicons name="star" size={11} color={colors.starYellow} /> : null}
      {code === "zh-Hans" ? <Ionicons name="star" size={9} color={colors.starYellow} /> : null}
      {code === "ja" ? <View style={styles.languageFlagDot} /> : null}
      {code === "ko" ? <View style={styles.languageFlagHalfDot} /> : null}
    </View>
  );
}

function LegalCopy({ copy, signUp, onOpen }: { copy: AuthCopy; signUp: boolean; onOpen: (page: "terms" | "privacy") => void }) {
  const styles = useThemedStyles(makeStyles);
  return (
    <Text style={styles.siLegal}>
      {signUp ? copy.termsLeadSignUp : copy.termsLeadContinue}{" "}
      <Text accessibilityRole="link" onPress={() => onOpen("terms")} style={styles.siLegalLink}>{copy.terms}</Text>{" "}
      {copy.and}{" "}
      <Text accessibilityRole="link" onPress={() => onOpen("privacy")} style={styles.siLegalLink}>{copy.privacy}</Text>.
    </Text>
  );
}

export function AuthFlow({
  view,
  language,
  onViewChange,
  onLanguageChange,
  onSignIn,
  onSignUp,
  onResendConfirmation,
  onForgotPassword,
  onContinueAsGuest,
  onPreview,
  onGoogleSignIn
}: AuthFlowProps) {
  const { colors } = useTheme();
  const board = boardFor(colors);
  const styles = useThemedStyles(makeStyles);
  const copy = authCopy[language === "vi" ? "vi" : "en"];
  const entranceStyle = useEntrance(view);
  const identity = brandCopy(language);
  const welcomeAnimated = useRef(false);
  const animateWelcome = view === "welcome" && !welcomeAnimated.current;
  useEffect(() => { if (view === "welcome") welcomeAnimated.current = true; }, [view]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [adultConfirmed, setAdultConfirmed] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [error, setError] = useState("");
  const [previewMessage, setPreviewMessage] = useState("");
  const [pendingConfirmationEmail, setPendingConfirmationEmail] = useState("");
  const [confirmationResent, setConfirmationResent] = useState(false);
  const [confirmationResendSubmitting, setConfirmationResendSubmitting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resetSubmitting, setResetSubmitting] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [googleMessage, setGoogleMessage] = useState<GoogleMessage | null>(null);
  const mountedRef = useRef(true);
  const intentGeneration = useRef(0);
  const operationPhase = useRef<"delay" | "network" | null>(null);
  const signUp = view === "sign-up";
  const forgotPassword = view === "forgot-password";
  const invalidSignupEmail = signUp && !!email.trim() && !isValidEmail(email);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      intentGeneration.current += 1;
    };
  }, []);

  useEffect(() => {
    intentGeneration.current += 1;
    operationPhase.current = null;
  }, [view]);
  const currentIntent = (generation: number) => mountedRef.current && intentGeneration.current === generation;

  const changeView = (nextView: AuthView) => {
    // A started auth request can adopt a session. Keep its visible form until
    // it settles; a not-yet-started UI delay can safely be cancelled instead.
    if (operationPhase.current === "network") return;
    intentGeneration.current += 1;
    operationPhase.current = null;
    setError("");
    setPreviewMessage("");
    setPendingConfirmationEmail("");
    setConfirmationResent(false);
    setConfirmationResendSubmitting(false);
    setSubmitting(false);
    setResetSubmitting(false);
    setGoogleBusy(false);
    setGoogleMessage(null);
    if (nextView === "sign-in" || nextView === "forgot-password") setEmail(email.trim());
    if (nextView === "forgot-password") {
      setPassword("");
      setPasswordVisible(false);
    }
    onViewChange(nextView);
  };

  const submitSignIn = async () => {
    if (operationPhase.current) return;
    if (!isValidEmail(email)) {
      setError(copy.invalidEmail);
      return;
    }
    if (!isValidPassword(password)) {
      setError(copy.shortPassword);
      return;
    }
    setError("");
    setPreviewMessage("");
    setSubmitting(true);
    const generation = ++intentGeneration.current;
    operationPhase.current = "delay";
    try {
      await new Promise((resolve) => setTimeout(resolve, 360));
      if (!currentIntent(generation)) return;
      operationPhase.current = "network";
      await onSignIn(email.trim(), password);
    } catch (submissionError) {
      if (currentIntent(generation)) setError(submissionError instanceof Error && submissionError.message ? submissionError.message : copy.invalidEmail);
    } finally {
      if (currentIntent(generation)) { operationPhase.current = null; setSubmitting(false); }
    }
  };

  // Google: the picker is Android's own; cancelling it returns here silently. Errors sit under the button.
  const startGoogleSignIn = async () => {
    if (operationPhase.current || !onGoogleSignIn) return;
    if (signUp && !adultConfirmed) {
      setError("");
      setGoogleMessage({ kind: "alert", text: copy.adultRequired });
      return;
    }
    setError("");
    setPreviewMessage("");
    setGoogleMessage(null);
    setGoogleBusy(true);
    const generation = ++intentGeneration.current;
    operationPhase.current = "network";
    try {
      const outcome = await onGoogleSignIn();
      if (currentIntent(generation) && outcome.status === "error") {
        setGoogleMessage(outcome.reason === "network"
          ? { kind: "alert", text: copy.googleNetwork }
          : outcome.reason === "play_services"
            ? { kind: "info", text: copy.googlePlayServices }
            : { kind: "alert", text: copy.googleUnavailable });
      }
    } catch {
      if (currentIntent(generation)) setGoogleMessage({ kind: "alert", text: copy.googleUnavailable });
    } finally {
      if (currentIntent(generation)) { operationPhase.current = null; setGoogleBusy(false); }
    }
  };

  const requestPasswordReset = async () => {
    if (operationPhase.current) return;
    if (!email.trim()) {
      setPreviewMessage("");
      setError(copy.resetPasswordEmailRequired);
      return;
    }
    if (!isValidEmail(email)) {
      setPreviewMessage("");
      setError(copy.invalidEmail);
      return;
    }
    setError("");
    setPreviewMessage("");
    setResetSubmitting(true);
    const generation = ++intentGeneration.current;
    operationPhase.current = "network";
    try {
      await onForgotPassword(email.trim());
      if (currentIntent(generation)) setPreviewMessage(copy.resetPasswordSent);
    } catch (submissionError) {
      if (currentIntent(generation)) setError(submissionError instanceof Error && submissionError.message ? submissionError.message : copy.invalidEmail);
    } finally {
      if (currentIntent(generation)) { operationPhase.current = null; setResetSubmitting(false); }
    }
  };

  const submitSignUp = async () => {
    if (operationPhase.current) return;
    if (!name.trim()) {
      setError(copy.missingName);
      return;
    }
    if (!isValidEmail(email)) {
      setError(copy.invalidEmail);
      return;
    }
    if (!isValidPassword(password)) {
      setError(copy.shortPassword);
      return;
    }
    if (!adultConfirmed) {
      setError(copy.adultRequired);
      return;
    }
    setError("");
    setPreviewMessage("");
    setSubmitting(true);
    const generation = ++intentGeneration.current;
    operationPhase.current = "delay";
    try {
      await new Promise((resolve) => setTimeout(resolve, 420));
      if (!currentIntent(generation)) return;
      operationPhase.current = "network";
      const outcome = await onSignUp(name.trim(), email.trim(), password);
      if (currentIntent(generation) && outcome === "pending-email-confirmation") {
        setPendingConfirmationEmail(email.trim());
        setPassword("");
        setPasswordVisible(false);
        setConfirmationResent(false);
      }
    } catch (submissionError) {
      if (currentIntent(generation)) setError(submissionError instanceof Error && submissionError.message ? submissionError.message : copy.invalidEmail);
    } finally {
      if (currentIntent(generation)) { operationPhase.current = null; setSubmitting(false); }
    }
  };

  const resendConfirmation = async () => {
    if (operationPhase.current) return;
    if (!pendingConfirmationEmail || !onResendConfirmation) return;
    setError("");
    setConfirmationResent(false);
    setConfirmationResendSubmitting(true);
    const generation = ++intentGeneration.current;
    operationPhase.current = "network";
    try {
      await onResendConfirmation(pendingConfirmationEmail);
      if (currentIntent(generation)) setConfirmationResent(true);
    } catch (submissionError) {
      if (currentIntent(generation)) setError(submissionError instanceof Error && submissionError.message ? submissionError.message : copy.confirmationResendError);
    } finally {
      if (currentIntent(generation)) { operationPhase.current = null; setConfirmationResendSubmitting(false); }
    }
  };

  if (view === "welcome") {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.welcomeBackground}>
          <Image
            accessibilityIgnoresInvertColors
            resizeMode="cover"
            source={welcomeBackground}
            style={[styles.welcomeBackgroundImage, Platform.OS === "web" && ({ objectPosition: "center center" } as any)]}
            testID="welcome-background"
          />
          <View style={styles.welcomeScrim} />
          <LanguageMenu language={language} onChange={onLanguageChange} />
          <ScrollView contentContainerStyle={styles.welcomeCanvas}>
            <View style={styles.welcomeHero}>
              <BrandReveal width={72} animate={animateWelcome} />
              <Image source={require("../../assets/runtime/brand/open-reflection-v1/logo/wordmark-ivory.png")} resizeMode="contain" style={{ width: 210, height: 52, marginTop: 12 }} accessible={false} />
              <Text style={styles.welcomePromise}>{identity.tagline}</Text>
              <Text style={styles.welcomeIntro}>{identity.intro}</Text>
            </View>
            <View style={styles.welcomeActions}>
              <Pressable
                accessibilityRole="button"
                onPress={() => onContinueAsGuest ? onContinueAsGuest() : changeView("sign-up")}
                style={({ pressed }) => [styles.primaryButton, pressed && styles.controlPressed]}
              >
                <Text style={styles.primaryButtonText}>{onContinueAsGuest ? copy.beginJourney : identity.createAccount}</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => changeView("sign-in")}
                style={({ pressed }) => [styles.welcomeSecondaryButton, pressed && styles.controlPressed]}
              >
                <Text style={styles.welcomeSecondaryText}>{identity.signIn}</Text>
              </Pressable>
              {onPreview ? (
                <Pressable accessibilityRole="button" onPress={onPreview} style={({ pressed }) => [styles.welcomePreviewButton, pressed && styles.controlPressed]}>
                  <Text style={styles.welcomePreviewText}>{language === "vi" ? "Xem thử không cần tài khoản" : "Look around without an account"}</Text>
                </Pressable>
              ) : null}
            </View>
          </ScrollView>
        </View>
      </SafeAreaView>
    );
  }

  if (forgotPassword || pendingConfirmationEmail) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : "height"}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[styles.formScroll, forgotPassword && styles.signInScroll]}
          >
            <Animated.View style={[styles.formCanvas, entranceStyle]}>
              <View style={styles.formTopBar}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={copy.back}
                  hitSlop={10}
                  onPress={() => changeView(forgotPassword ? "sign-in" : "welcome")}
                  style={styles.backButton}
                >
                  <Ionicons name="arrow-back" size={28} color={colors.onSurface} />
                </Pressable>
                <Brand width={40} />
                <View style={styles.backButton} />
              </View>

              {forgotPassword ? (
                <View style={[styles.formHeader, styles.forgotPasswordHeader]}>
                  <Text style={styles.formTitle}>{copy.forgotPasswordTitle}</Text>
                  <Text style={styles.formBody}>{copy.forgotPasswordBody}</Text>
                </View>
              ) : null}

              {forgotPassword ? (
                <View style={styles.fields}>
                  <FieldLabel label={copy.email} />
                  <TextInput
                    accessibilityLabel={copy.email}
                    autoCapitalize="none"
                    autoComplete="email"
                    keyboardType="email-address"
                    onChangeText={(value) => { setEmail(value); setError(""); setPreviewMessage(""); }}
                    placeholder={copy.emailPlaceholder}
                    placeholderTextColor={alpha(colors.moon, 0.55)}
                    style={[styles.input, styles.signInInput]}
                    value={email}
                  />
                  {error ? <Text accessibilityRole="alert" style={styles.errorText}>{error}</Text> : null}
                  <Pressable
                    accessibilityRole="button"
                    disabled={resetSubmitting}
                    onPress={() => void requestPasswordReset()}
                    style={({ pressed }) => [styles.primaryButton, styles.signInPrimary, (pressed || resetSubmitting) && styles.controlPressed]}
                  >
                    <Text style={styles.signInPrimaryText}>{resetSubmitting ? copy.resettingPassword : copy.sendResetLink}</Text>
                  </Pressable>
                  <Pressable
                    hitSlop={2}
                    accessibilityRole="button"
                    onPress={() => changeView("sign-in")}
                    style={({ pressed }) => [styles.forgotBackButton, pressed && styles.controlPressed]}
                  >
                    <Text style={styles.forgotBackText}>{copy.continueToSignIn}</Text>
                  </Pressable>
                </View>
              ) : (
                <View accessibilityLiveRegion="polite" accessibilityRole="alert" style={styles.confirmationState}>
                  <View style={styles.confirmationIcon}>
                    <Ionicons name="mail-open-outline" size={28} color={colors.gold} />
                  </View>
                  <Text style={styles.confirmationTitle}>{copy.confirmationTitle}</Text>
                  <Text style={styles.confirmationBody}>{copy.confirmationBody(pendingConfirmationEmail)}</Text>
                  {onResendConfirmation ? (
                    <Pressable
                      accessibilityRole="button"
                      disabled={confirmationResendSubmitting}
                      onPress={() => void resendConfirmation()}
                      style={({ pressed }) => [styles.confirmationSecondaryButton, (pressed || confirmationResendSubmitting) && styles.controlPressed]}
                    >
                      <Text style={styles.confirmationSecondaryText}>{confirmationResendSubmitting ? copy.resendingConfirmation : copy.resendConfirmation}</Text>
                    </Pressable>
                  ) : null}
                  {confirmationResent ? <Text style={styles.confirmationSuccess}>{copy.confirmationResent}</Text> : null}
                  {error ? <Text accessibilityRole="alert" style={styles.errorText}>{error}</Text> : null}
                  <Pressable
                    accessibilityRole="button"
                    disabled={confirmationResendSubmitting}
                    onPress={() => changeView("sign-in")}
                    style={({ pressed }) => [styles.confirmationPrimaryButton, (pressed || confirmationResendSubmitting) && styles.controlPressed]}
                  >
                    <Text style={styles.confirmationPrimaryText}>{copy.continueToSignIn}</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    disabled={confirmationResendSubmitting}
                    onPress={() => changeView("forgot-password")}
                    style={({ pressed }) => [styles.confirmationSecondaryButton, (pressed || confirmationResendSubmitting) && styles.controlPressed]}
                  >
                    <Text style={styles.confirmationSecondaryText}>{copy.forgotPassword}</Text>
                  </Pressable>
                </View>
              )}

              {previewMessage ? (
                <View accessibilityRole="alert" style={styles.previewPanel}>
                  <Ionicons name="information-circle-outline" size={18} color={colors.gold} />
                  <Text style={styles.previewText}>{previewMessage}</Text>
                </View>
              ) : null}
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  // Sign-in and sign-up: the approved SignIn board. Email form, "hoặc", Google (only when it works), footer.
  const passwordToggleLabel = passwordVisible ? (language === "vi" ? "Ẩn mật khẩu" : "Hide password") : (language === "vi" ? "Hiện mật khẩu" : "Show password");
  return (
    <SafeAreaView style={[styles.safeArea, styles.siSafeArea]}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.siScroll}>
          <Animated.View style={[styles.siCanvas, entranceStyle]}>
            <View style={styles.siHead}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={copy.back}
                disabled={googleBusy}
                hitSlop={8}
                onPress={() => changeView("welcome")}
                style={({ pressed }) => [styles.siBack, pressed && styles.controlPressed]}
              >
                <Ionicons name="chevron-back" size={22} color={board.ivory} />
              </Pressable>
              <Brand width={24} />
              <View style={styles.siBack} />
            </View>

            <View style={styles.siIntro}>
              <Text accessibilityRole="header" style={styles.siTitle}>{signUp ? copy.signUpTitle : copy.signInTitle}</Text>
              <Text style={styles.siLead}>{signUp ? copy.signUpBody : copy.signInBody}</Text>
            </View>

            <View pointerEvents={googleBusy ? "none" : "auto"} style={[styles.siForm, googleBusy && styles.siDimmed]}>
              {signUp ? (
                <View style={styles.siField}>
                  <Text style={styles.siLabel}>{copy.name}</Text>
                  <TextInput
                    accessibilityLabel={copy.name}
                    autoCapitalize="words"
                    editable={!googleBusy}
                    onChangeText={(value) => { setName(value); setError(""); }}
                    placeholder={copy.namePlaceholder}
                    placeholderTextColor={board.faint}
                    style={styles.siInput}
                    value={name}
                  />
                </View>
              ) : null}
              <View style={styles.siField}>
                <Text style={styles.siLabel}>{copy.email}</Text>
                <TextInput
                  accessibilityLabel={copy.email}
                  autoCapitalize="none"
                  autoComplete="email"
                  editable={!googleBusy}
                  keyboardType="email-address"
                  onChangeText={(value) => { setEmail(value); setError(""); }}
                  placeholder={copy.emailPlaceholder}
                  placeholderTextColor={board.faint}
                  style={styles.siInput}
                  value={email}
                />
                {invalidSignupEmail && error !== copy.invalidEmail ? (
                  <Text accessibilityLiveRegion="polite" style={styles.siError}>{copy.invalidEmail}</Text>
                ) : null}
              </View>
              <View style={styles.siField}>
                <Text style={styles.siLabel}>{copy.password}</Text>
                <View style={styles.siPasswordField}>
                  <TextInput
                    accessibilityLabel={copy.password}
                    autoCapitalize="none"
                    autoComplete={signUp ? "new-password" : "current-password"}
                    editable={!googleBusy}
                    onChangeText={(value) => { setPassword(value); setError(""); }}
                    placeholder={copy.passwordPlaceholder}
                    placeholderTextColor={board.faint}
                    secureTextEntry={!passwordVisible}
                    style={[styles.siInput, styles.siPasswordInput]}
                    value={password}
                  />
                  <Pressable
                    hitSlop={2}
                    accessibilityRole="button"
                    accessibilityLabel={passwordToggleLabel}
                    onPress={() => setPasswordVisible((current) => !current)}
                    style={styles.siEye}
                  >
                    <Ionicons name={passwordVisible ? "eye-off-outline" : "eye-outline"} size={20} color={board.lead} />
                  </Pressable>
                </View>
              </View>
              {signUp ? (
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityLabel={copy.adultConfirm}
                  accessibilityState={{ checked: adultConfirmed }}
                  onPress={() => { setAdultConfirmed((current) => !current); setError(""); setGoogleMessage(null); }}
                  style={({ pressed }) => [styles.siCheckRow, pressed && styles.controlPressed]}
                >
                  <Ionicons name={adultConfirmed ? "checkbox" : "square-outline"} size={22} color={adultConfirmed ? colors.gold : board.lead} />
                  <Text style={styles.siCheckText}>{copy.adultConfirm}</Text>
                </Pressable>
              ) : (
                <Pressable
                  accessibilityRole="link"
                  hitSlop={8}
                  onPress={() => changeView("forgot-password")}
                  style={({ pressed }) => [styles.siForgot, pressed && styles.controlPressed]}
                >
                  <Text style={styles.siForgotText}>{copy.forgotPassword}</Text>
                </Pressable>
              )}
              {error ? <Text accessibilityRole="alert" style={styles.siError}>{error}</Text> : null}
              <Pressable
                accessibilityRole="button"
                disabled={submitting || googleBusy}
                onPress={() => void (signUp ? submitSignUp() : submitSignIn())}
                style={({ pressed }) => [styles.siPrimary, (pressed || submitting) && styles.controlPressed]}
              >
                <Text style={styles.siPrimaryText}>
                  {signUp ? (submitting ? copy.creating : copy.createAccount) : (submitting ? copy.continuing : copy.signIn)}
                </Text>
              </Pressable>
            </View>

            {onGoogleSignIn ? (
              <>
                <View style={styles.siDivider}>
                  <View style={styles.siDividerLine} />
                  <Text style={styles.siDividerText}>{copy.or}</Text>
                  <View style={styles.siDividerLine} />
                </View>
                <View style={styles.siSocial}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={googleBusy ? copy.googleOpening : copy.googleContinue}
                    accessibilityState={{ busy: googleBusy, disabled: googleBusy || submitting }}
                    disabled={googleBusy || submitting}
                    onPress={() => void startGoogleSignIn()}
                    style={({ pressed }) => [styles.siGoogle, pressed && styles.controlPressed]}
                  >
                    {googleBusy
                      ? <ActivityIndicator size="small" color={board.ivory} />
                      : <Ionicons name="logo-google" size={18} color={board.ivory} />}
                    <Text style={[styles.siGoogleText, googleBusy && styles.siGoogleTextBusy]}>{googleBusy ? copy.googleOpening : copy.googleContinue}</Text>
                  </Pressable>
                  {googleMessage ? (
                    <Text
                      accessibilityLiveRegion="polite"
                      accessibilityRole={googleMessage.kind === "alert" ? "alert" : "text"}
                      style={[styles.siNotice, googleMessage.kind === "alert" ? styles.siNoticeAlert : styles.siNoticeInfo]}
                    >
                      {googleMessage.text}
                    </Text>
                  ) : null}
                </View>
              </>
            ) : null}

            {previewMessage ? (
              <View accessibilityRole="alert" style={[styles.previewPanel, styles.siPreviewPanel]}>
                <Ionicons name="information-circle-outline" size={18} color={colors.gold} />
                <Text style={styles.previewText}>{previewMessage}</Text>
              </View>
            ) : null}

            <View style={styles.siFoot}>
              <View style={styles.siSwitchRow}>
                <Text style={styles.siSwitchText}>{signUp ? copy.alreadyHaveProfile : copy.newToNilaza}</Text>
                <Pressable
                  accessibilityRole="link"
                  disabled={googleBusy}
                  hitSlop={8}
                  onPress={() => changeView(signUp ? "sign-in" : "sign-up")}
                  style={styles.siSwitchLink}
                >
                  <Text style={styles.siSwitchLinkText}>{signUp ? copy.signIn : copy.createAccount}</Text>
                </Pressable>
              </View>
              {!signUp && onPreview ? (
                <Pressable
                  hitSlop={2}
                  accessibilityRole="button"
                  disabled={googleBusy}
                  onPress={onPreview}
                  style={({ pressed }) => [styles.siPreview, pressed && styles.controlPressed]}
                >
                  <Text style={styles.siPreviewText}>{copy.previewNoAccount}</Text>
                </Pressable>
              ) : null}
              <LegalCopy copy={copy} signUp={signUp} onOpen={(page) => { void Linking.openURL(nilazaLegalUrlFor(page, language)).catch(() => undefined); }} />
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}


function FieldLabel({ label }: { label: string }) {
  const styles = useThemedStyles(makeStyles);
  return <Text style={styles.fieldLabel}>{label}</Text>;
}

const makeStyles = (colors: Palette, board = boardFor(colors)) => StyleSheet.create({
  // SignIn board (390 wide): sizes and colours copied from SignIn.dc.html.
  siSafeArea: { backgroundColor: board.background },
  siScroll: { flexGrow: 1 },
  siCanvas: { alignSelf: "center", flexGrow: 1, maxWidth: 520, width: "100%" },
  siHead: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 12, paddingTop: 12 },
  siBack: { alignItems: "center", height: 44, justifyContent: "center", width: 44 },
  siIntro: { paddingHorizontal: 24, paddingTop: 18 },
  siTitle: { color: board.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 34, lineHeight: 38 },
  siLead: { color: board.lead, fontFamily: typography.bodyFontFamily, fontSize: 14.5, lineHeight: 22, marginTop: 8 },
  siForm: { gap: 14, marginHorizontal: 24, marginTop: 24 },
  siDimmed: { opacity: 0.4 },
  siField: { gap: 6 },
  siLabel: { color: board.label, fontFamily: typography.bodyFontFamily, fontSize: 13.5, lineHeight: 20 },
  siInput: {
    backgroundColor: board.field,
    borderColor: board.border,
    borderRadius: 8,
    borderWidth: 1,
    color: board.ivory,
    fontFamily: typography.bodyFontFamily,
    fontSize: 16,
    minHeight: 52,
    paddingHorizontal: 14,
    paddingVertical: 12
  },
  siPasswordField: { justifyContent: "center" },
  siPasswordInput: { paddingRight: 52 },
  siEye: { alignItems: "center", height: 44, justifyContent: "center", position: "absolute", right: 4, width: 44 },
  siForgot: { alignSelf: "flex-end", justifyContent: "center", minHeight: 32 },
  siForgotText: { color: colors.gold, fontFamily: typography.bodyFontFamily, fontSize: 13.5, lineHeight: 20 },
  siCheckRow: { alignItems: "center", flexDirection: "row", gap: 12, minHeight: 48 },
  siCheckText: { color: board.label, flex: 1, fontFamily: typography.bodyFontFamily, fontSize: 14, lineHeight: 20 },
  siError: { color: colors.gold, fontFamily: typography.bodyFontFamily, fontSize: 13.5, lineHeight: 20 },
  siPrimary: { alignItems: "center", backgroundColor: board.ivory, borderRadius: 8, justifyContent: "center", minHeight: 54, paddingHorizontal: 16, paddingVertical: 8 },
  siPrimaryText: { color: board.background, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 15.5, lineHeight: 22, textAlign: "center" },
  siDivider: { alignItems: "center", flexDirection: "row", gap: 12, marginHorizontal: 24, marginTop: 20 },
  siDividerLine: { backgroundColor: board.line, flex: 1, height: 1 },
  siDividerText: { color: board.faint, fontFamily: typography.bodyFontFamily, fontSize: 12, lineHeight: 18 },
  siSocial: { gap: 10, marginHorizontal: 24, marginTop: 16 },
  siGoogle: {
    alignItems: "center",
    borderColor: board.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    gap: 10,
    justifyContent: "center",
    minHeight: 52,
    paddingHorizontal: 12,
    paddingVertical: 8
  },
  siGoogleText: { color: board.ivory, flexShrink: 1, fontFamily: typography.bodyFontFamily, fontSize: 15, lineHeight: 22, textAlign: "center" },
  siGoogleTextBusy: { color: board.lead },
  siNotice: { borderRadius: 8, borderWidth: 1, fontFamily: typography.bodyFontFamily, fontSize: 13.5, lineHeight: 20, paddingHorizontal: 14, paddingVertical: 12 },
  siNoticeAlert: { borderColor: board.alertBorder, color: board.label },
  siNoticeInfo: { borderColor: board.border, color: board.lead },
  siPreviewPanel: { marginHorizontal: 24 },
  siFoot: { alignItems: "center", marginTop: "auto", paddingBottom: 28, paddingHorizontal: 24, paddingTop: 28 },
  siSwitchRow: { alignItems: "center", flexDirection: "row", flexWrap: "wrap", justifyContent: "center" },
  siSwitchText: { color: board.label, fontFamily: typography.bodyFontFamily, fontSize: 14, lineHeight: 20 },
  siSwitchLink: { justifyContent: "center", minHeight: 44, paddingHorizontal: 6 },
  siSwitchLinkText: { color: colors.gold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14, lineHeight: 20 },
  siPreview: { justifyContent: "center", minHeight: 44 },
  siPreviewText: { color: board.lead, fontFamily: typography.bodyFontFamily, fontSize: 13.5, lineHeight: 20, textAlign: "center", textDecorationLine: "underline" },
  siLegal: { color: board.faint, fontFamily: typography.bodyFontFamily, fontSize: 12, lineHeight: 18, marginTop: 4, textAlign: "center" },
  siLegalLink: { color: colors.gold, textDecorationLine: "underline" },
  safeArea: {
    backgroundColor: colors.surface,
    flex: 1,
    width: "100%"
  },
  flex: {
    flex: 1
  },
  welcomeBackground: {
    backgroundColor: colors.surfaceLowest,
    flex: 1,
    overflow: "hidden",
    width: "100%"
  },
  welcomeBackgroundImage: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    height: "100%",
    opacity: 0.65,
    width: "100%"
  },
  welcomeScrim: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: alpha(colors.charcoal, 0.12)
  },
  languageMenu: {
    alignSelf: "flex-end",
    marginRight: spacing.screen,
    marginTop: spacing.sm,
    position: "relative",
    width: 176,
    zIndex: 4
  },
  languageTrigger: {
    alignItems: "center",
    backgroundColor: alpha(colors.surfaceLow, 0.92),
    borderColor: colors.outlineVariant,
    borderRadius: radius.control,
    borderWidth: 1,
    flexDirection: "row",
    gap: 8,
    minHeight: 44,
    paddingHorizontal: 11
  },
  languageTriggerText: {
    color: colors.onSurface,
    flex: 1,
    fontFamily: typography.bodySemiBoldFontFamily,
    fontSize: 12,
    marginLeft: 4,
    marginRight: 8
  },
  languageTriggerChevron: {
    marginLeft: 4
  },
  languageFlag: {
    alignItems: "center",
    backgroundColor: alpha(colors.surfaceLowest, 0.72),
    borderColor: alpha(colors.ivory, 0.22),
    borderRadius: 5,
    borderWidth: 1,
    height: 24,
    justifyContent: "center",
    overflow: "hidden",
    width: 32
  },
  // Flags are pictures of real flags: fixed colours in both themes.
  languageFlagVi: {
    backgroundColor: "#C9282D"
  },
  languageFlagZh: {
    alignItems: "flex-start",
    backgroundColor: "#D62828",
    paddingLeft: 6
  },
  languageFlagJa: {
    backgroundColor: "#F7F1E6"
  },
  languageFlagKo: {
    backgroundColor: "#F7F1E6"
  },
  languageFlagDot: {
    backgroundColor: "#C9282D",
    borderRadius: 999,
    height: 12,
    width: 12
  },
  languageFlagHalfDot: {
    backgroundColor: "#C9282D",
    borderColor: "#0E5A5A",
    borderRadius: 999,
    borderTopWidth: 6,
    height: 14,
    width: 14
  },
  languageFlagDisabled: {
    opacity: 0.7
  },
  languageDropdown: {
    backgroundColor: alpha(colors.surfaceLow, 0.98),
    borderColor: colors.outlineVariant,
    borderRadius: radius.control,
    borderWidth: 1,
    overflow: "hidden",
    position: "absolute",
    right: 0,
    top: 46,
    width: 224
  },
  languageDropdownItem: {
    alignItems: "center",
    borderBottomColor: alpha(colors.outlineVariant, 0.42),
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 54,
    paddingHorizontal: 12,
    paddingVertical: 8
  },
  languageDropdownItemActive: {
    backgroundColor: alpha(colors.gold, 0.1)
  },
  languageDropdownItemDisabled: {
    backgroundColor: alpha(colors.charcoal, 0.32)
  },
  languageDropdownLabel: {
    flex: 1,
    marginLeft: 10
  },
  languageNativeText: {
    color: colors.onSurface,
    fontFamily: typography.bodySemiBoldFontFamily,
    fontSize: 13
  },
  languageEnglishText: {
    color: colors.textSmall,
    fontFamily: typography.bodyFontFamily,
    fontSize: 11,
    marginTop: 2
  },
  languageDisabledText: {
    color: alpha(colors.moon, 0.55)
  },
  languageSoonText: {
    color: colors.gold,
    fontFamily: typography.bodySemiBoldFontFamily,
    fontSize: 9,
    letterSpacing: 0.5,
    marginLeft: 12,
    textTransform: "uppercase"
  },
  welcomeCanvas: {
    flexGrow: 1,
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    justifyContent: "space-between",
    paddingBottom: 36,
    paddingHorizontal: spacing.screen
  },
  welcomeHero: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    paddingBottom: 34,
    paddingTop: 260
  },
  welcomePromise: {
    color: colors.onSurface,
    fontFamily: typography.headlineFontFamily,
    fontSize: 23,
    lineHeight: 32,
    marginTop: 24,
    maxWidth: 320,
    textAlign: "center"
  },
  welcomeIntro: { color: colors.moon, fontFamily: typography.bodyFontFamily, fontSize: 16, lineHeight: 24, textAlign: "center", maxWidth: 340, marginTop: 16 },
  welcomeActions: {
    alignSelf: "center",
    maxWidth: 440,
    width: "100%"
  },
  primaryButton: {
    alignItems: "center",
    backgroundColor: colors.ivory,
    borderRadius: radius.control,
    justifyContent: "center",
    minHeight: 58,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md
  },
  primaryButtonText: {
    color: colors.surfaceLowest,
    fontFamily: typography.bodySemiBoldFontFamily,
    fontSize: 14,
    letterSpacing: 2.3,
    textAlign: "center",
    textTransform: "uppercase"
  },
  controlPressed: {
    opacity: 0.68,
    transform: [{ scale: 0.99 }]
  },
  welcomeSecondaryButton: {
    alignItems: "center",
    borderColor: colors.outlineVariant,
    borderRadius: radius.control,
    borderWidth: 1,
    justifyContent: "center",
    marginTop: spacing.md,
    minHeight: 72,
    paddingHorizontal: spacing.lg,
    paddingVertical: 12
  },
  welcomeSecondaryText: {
    color: colors.gold,
    fontFamily: typography.bodySemiBoldFontFamily,
    fontSize: 13,
    letterSpacing: 1.7,
    textAlign: "center",
    textTransform: "uppercase"
  },
  welcomePreviewButton: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.sm,
    minHeight: 48
  },
  welcomePreviewText: {
    color: colors.ivory,
    fontFamily: typography.bodyFontFamily,
    fontSize: 14,
    textDecorationLine: "underline"
  },
  formScroll: {
    flexGrow: 1,
    paddingBottom: 44,
    paddingHorizontal: spacing.screen
  },
  signInScroll: {
    justifyContent: "center"
  },
  formCanvas: {
    alignSelf: "center",
    maxWidth: 440,
    width: "100%"
  },
  formTopBar: {
    alignItems: "center",
    borderBottomColor: alpha(colors.outlineVariant, 0.24),
    borderBottomWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    marginHorizontal: -spacing.screen,
    minHeight: 64,
    paddingHorizontal: spacing.md
  },
  backButton: {
    alignItems: "center",
    height: 44,
    justifyContent: "center",
    width: 44
  },
  formHeader: {
    alignItems: "center",
    marginBottom: 42
  },
  forgotPasswordHeader: {
    marginBottom: 30,
    paddingTop: 34
  },
  formTitle: {
    color: colors.gold,
    fontFamily: typography.headlineFontFamily,
    fontSize: 46,
    lineHeight: 54,
    textAlign: "center"
  },
  formBody: {
    color: colors.onSurfaceVariant,
    fontFamily: typography.bodyFontFamily,
    fontSize: 17,
    lineHeight: 25,
    marginTop: spacing.md,
    maxWidth: 360,
    textAlign: "center"
  },
  fields: {
    width: "100%"
  },
  fieldLabel: {
    color: colors.textSmall,
    fontFamily: typography.bodySemiBoldFontFamily,
    fontSize: 12,
    letterSpacing: 1.4,
    marginBottom: 9,
    marginLeft: 4,
    marginTop: spacing.md,
    textTransform: "uppercase"
  },
  input: {
    backgroundColor: colors.surfaceContainer,
    borderColor: colors.outlineVariant,
    borderRadius: radius.control,
    borderWidth: 1,
    color: colors.onSurface,
    fontFamily: typography.bodyFontFamily,
    fontSize: 16,
    minHeight: 56,
    paddingHorizontal: spacing.md,
    paddingVertical: 14
  },
  errorText: {
    color: colors.errorText,
    fontFamily: typography.bodyMediumFontFamily,
    fontSize: 13,
    lineHeight: 19,
    marginTop: spacing.sm
  },
  signInInput: {
    backgroundColor: colors.surfaceHigh,
    minHeight: 58
  },
  forgotBackButton: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.lg,
    minHeight: 44
  },
  forgotBackText: {
    color: colors.gold,
    fontFamily: typography.bodySemiBoldFontFamily,
    fontSize: 14
  },
  signInPrimary: {
    marginTop: spacing.md
  },
  signInPrimaryText: {
    color: colors.surfaceLowest,
    fontFamily: typography.bodyMediumFontFamily,
    fontSize: 17
  },
  previewPanel: {
    alignItems: "flex-start",
    backgroundColor: alpha(colors.gold, 0.08),
    borderColor: alpha(colors.gold, 0.28),
    borderRadius: radius.control,
    borderWidth: 1,
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.md,
    padding: spacing.md
  },
  confirmationState: {
    alignItems: "center",
    backgroundColor: alpha(colors.gold, 0.08),
    borderColor: alpha(colors.gold, 0.28),
    borderRadius: radius.card,
    borderWidth: 1,
    marginTop: spacing.xl,
    padding: spacing.xl,
    width: "100%"
  },
  confirmationIcon: {
    alignItems: "center",
    backgroundColor: alpha(colors.gold, 0.14),
    borderRadius: 999,
    height: 58,
    justifyContent: "center",
    marginBottom: spacing.md,
    width: 58
  },
  confirmationTitle: {
    color: colors.onSurface,
    fontFamily: typography.headlineFontFamily,
    fontSize: 24,
    lineHeight: 30,
    textAlign: "center"
  },
  confirmationBody: {
    color: colors.onSurfaceVariant,
    fontFamily: typography.bodyFontFamily,
    fontSize: 14,
    lineHeight: 21,
    marginTop: spacing.sm,
    textAlign: "center"
  },
  confirmationSecondaryButton: {
    alignItems: "center",
    borderColor: colors.outlineVariant,
    borderRadius: radius.control,
    borderWidth: 1,
    marginTop: spacing.lg,
    minHeight: 48,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    width: "100%"
  },
  confirmationSecondaryText: {
    color: colors.gold,
    fontFamily: typography.bodySemiBoldFontFamily,
    fontSize: 14
  },
  confirmationSuccess: {
    color: colors.tealOnDark,
    fontFamily: typography.bodyMediumFontFamily,
    fontSize: 13,
    lineHeight: 19,
    marginTop: spacing.sm,
    textAlign: "center"
  },
  confirmationPrimaryButton: {
    alignItems: "center",
    backgroundColor: colors.gold,
    borderRadius: radius.control,
    justifyContent: "center",
    marginTop: spacing.md,
    minHeight: 52,
    paddingHorizontal: spacing.md,
    width: "100%"
  },
  confirmationPrimaryText: {
    color: colors.surfaceLowest,
    fontFamily: typography.bodySemiBoldFontFamily,
    fontSize: 15
  },
  previewText: {
    color: colors.onSurfaceVariant,
    flex: 1,
    fontFamily: typography.bodyFontFamily,
    fontSize: 13,
    lineHeight: 19
  }
});
