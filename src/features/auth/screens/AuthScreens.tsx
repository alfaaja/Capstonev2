import { zodResolver } from '@hookform/resolvers/zod';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { KeyboardAvoidingView, Platform, Pressable, View } from 'react-native';
import { useState } from 'react';

import { AppText, Button, PasswordField, TextField } from '../../../components/ui';
import { Screen } from '../../../components/layout';
import type { AuthStackParamList } from '../../../navigation/types';
import { useAppTheme } from '../../../theme/useAppTheme';
import { useSession } from '../session/SessionProvider';
import { useServiceContext } from '../../../services/ServiceProvider';

const loginSchema = z.object({
  email: z.string().trim().email('Masukkan alamat email yang valid.'),
  password: z.string().min(6, 'Password minimal 6 karakter.'),
});
const registerSchema = loginSchema.extend({
  name: z.string().trim().min(2, 'Nama minimal 2 karakter.'),
  phone: z.string().trim().min(10, 'Nomor HP minimal 10 digit.'),
  confirmPassword: z.string(),
}).refine((value) => value.password === value.confirmPassword, { message: 'Konfirmasi password tidak cocok.', path: ['confirmPassword'] });
const forgotSchema = z.object({ email: z.string().trim().email('Masukkan alamat email yang valid.') });

type LoginProps = NativeStackScreenProps<AuthStackParamList, 'Login'>;
type RegisterProps = NativeStackScreenProps<AuthStackParamList, 'Register'>;
type ForgotProps = NativeStackScreenProps<AuthStackParamList, 'ForgotPassword'>;

function AuthShell({ children, subtitle, title }: { children: React.ReactNode; title: string; subtitle: string }) {
  const { colors, radii, spacing } = useAppTheme();
  return <Screen edges={['bottom', 'left', 'right']} scroll contentContainerStyle={{ backgroundColor: colors.brandSurface }}>
    <KeyboardAvoidingView behavior={Platform.select({ ios: 'padding', default: undefined })} style={{ flex: 1 }}>
      <View style={{ padding: spacing[5], gap: spacing[2] }}>
        <View style={{ width: 52, height: 52, borderRadius: radii.lg, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' }}><AppText variant="heading" style={{ color: colors.onAccent }}>JA</AppText></View>
        <AppText variant="title" style={{ color: colors.onBrand }}>{title}</AppText>
        <AppText tone="inverse" style={{ opacity: 0.72 }}>{subtitle}</AppText>
      </View>
      <View style={{ flex: 1, gap: spacing[4], padding: spacing[5], borderTopLeftRadius: radii.xl, borderTopRightRadius: radii.xl, backgroundColor: colors.surface }}>{children}</View>
    </KeyboardAvoidingView>
  </Screen>;
}

export function LoginScreen({ navigation }: LoginProps) {
  const { signIn } = useSession();
  const form = useForm<z.input<typeof loginSchema>>({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } });
  const submit = form.handleSubmit(async (values) => { try { await signIn(values); navigation.getParent()?.goBack(); } catch (error) { form.setError('root', { message: error instanceof Error ? error.message : 'Gagal masuk.' }); } });
  return <AuthShell title="Selamat datang" subtitle="Masuk untuk melanjutkan pemesanan bordir custom.">
    <Controller control={form.control} name="email" render={({ field, fieldState }) => <TextField autoCapitalize="none" autoComplete="email" errorText={fieldState.error?.message} keyboardType="email-address" label="Email" onChangeText={field.onChange} onBlur={field.onBlur} value={field.value} />}/>
    <Controller control={form.control} name="password" render={({ field, fieldState }) => <PasswordField errorText={fieldState.error?.message} label="Password" onChangeText={field.onChange} onBlur={field.onBlur} onSubmitEditing={submit} returnKeyType="done" value={field.value} />}/>
    {form.formState.errors.root?.message ? <AppText tone="danger" variant="caption">{form.formState.errors.root.message}</AppText> : null}
    <Pressable accessibilityRole="button" onPress={() => navigation.navigate('ForgotPassword')}><AppText align="right" tone="accent" variant="label">Lupa password?</AppText></Pressable>
    <Button fullWidth label="Masuk" loading={form.formState.isSubmitting} onPress={submit} size="lg" />
    <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 4 }}><AppText tone="muted">Belum punya akun?</AppText><Pressable accessibilityRole="button" onPress={() => navigation.navigate('Register')}><AppText tone="accent" variant="label">Daftar</AppText></Pressable></View>
  </AuthShell>;
}

export function RegisterScreen({ navigation }: RegisterProps) {
  const { signUp } = useSession();
  const form = useForm<z.input<typeof registerSchema>>({ resolver: zodResolver(registerSchema), defaultValues: { name: '', email: '', phone: '', password: '', confirmPassword: '' } });
  const submit = form.handleSubmit(async (values) => { try { await signUp({ name: values.name, email: values.email, phone: values.phone, password: values.password }); navigation.getParent()?.goBack(); } catch (error) { form.setError('root', { message: error instanceof Error ? error.message : 'Gagal mendaftar.' }); } });
  return <AuthShell title="Buat akun baru" subtitle="Daftar sekarang dan mulai pesan dengan mudah.">
    <Controller control={form.control} name="name" render={({ field, fieldState }) => <TextField autoComplete="name" errorText={fieldState.error?.message} label="Nama lengkap" onBlur={field.onBlur} onChangeText={field.onChange} value={field.value} />}/>
    <Controller control={form.control} name="email" render={({ field, fieldState }) => <TextField autoCapitalize="none" autoComplete="email" errorText={fieldState.error?.message} keyboardType="email-address" label="Email" onBlur={field.onBlur} onChangeText={field.onChange} value={field.value} />}/>
    <Controller control={form.control} name="phone" render={({ field, fieldState }) => <TextField autoComplete="tel" errorText={fieldState.error?.message} keyboardType="phone-pad" label="Nomor WhatsApp" onBlur={field.onBlur} onChangeText={field.onChange} value={field.value} />}/>
    <Controller control={form.control} name="password" render={({ field, fieldState }) => <PasswordField errorText={fieldState.error?.message} label="Password" onBlur={field.onBlur} onChangeText={field.onChange} value={field.value} />}/>
    <Controller control={form.control} name="confirmPassword" render={({ field, fieldState }) => <PasswordField errorText={fieldState.error?.message} label="Konfirmasi password" onBlur={field.onBlur} onChangeText={field.onChange} returnKeyType="done" value={field.value} />}/>
    {form.formState.errors.root?.message ? <AppText tone="danger" variant="caption">{form.formState.errors.root.message}</AppText> : null}
    <Button fullWidth label="Daftar sekarang" loading={form.formState.isSubmitting} onPress={submit} size="lg" />
    <Pressable accessibilityRole="button" onPress={() => navigation.goBack()}><AppText align="center" tone="accent" variant="label">Sudah punya akun? Masuk</AppText></Pressable>
  </AuthShell>;
}

export function ForgotPasswordScreen({ navigation }: ForgotProps) {
  const { mode } = useServiceContext();
  const [submitted, setSubmitted] = useState(false);
  const form = useForm<z.input<typeof forgotSchema>>({ resolver: zodResolver(forgotSchema), defaultValues: { email: '' } });
  return <AuthShell title="Lupa password" subtitle="Masukkan email untuk memeriksa ketersediaan pemulihan akun.">
    {submitted ? <><AppText variant="heading">Email terkirim</AppText><AppText tone="muted">Simulasi mock selesai. Integrasi email reset menunggu contract backend.</AppText><Button fullWidth label="Kembali ke masuk" onPress={() => navigation.navigate('Login')} /></> : <><Controller control={form.control} name="email" render={({ field, fieldState }) => <TextField autoCapitalize="none" autoComplete="email" errorText={fieldState.error?.message} keyboardType="email-address" label="Email" onBlur={field.onBlur} onChangeText={field.onChange} value={field.value} />}/>{form.formState.errors.root?.message ? <AppText tone="danger" variant="caption">{form.formState.errors.root.message}</AppText> : null}<Button fullWidth label="Kirim link reset" loading={form.formState.isSubmitting} onPress={form.handleSubmit(async () => { if (mode === 'mock') setSubmitted(true); else form.setError('root', { message: 'Contract reset password Supabase belum tersedia.' }); })} size="lg" /></>}
  </AuthShell>;
}
