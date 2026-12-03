import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import api, { mensagemErro } from '@/services/api';
import { Colors } from '@/constants/Colors';

// Esqueci minha senha, em 2 passos:
// 1) a usuaria informa o e-mail e o backend envia um codigo de 6 numeros;
// 2) ela digita o codigo e a nova senha.

const emailValido = (e: string) => /^\S+@\S+\.\S+$/.test(e.trim());

export default function RecuperarSenhaScreen() {
  const router = useRouter();
  const [passo, setPasso] = useState<'email' | 'codigo'>('email');
  const [email, setEmail] = useState('');
  const [codigo, setCodigo] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erros, setErros] = useState<Record<string, string>>({});

  const enviarCodigo = async () => {
    if (!emailValido(email)) {
      setErros({ email: 'E-mail inválido' });
      return;
    }
    setErros({});
    setCarregando(true);
    try {
      await api.post('/auth/esqueci-senha', { email: email.trim() });
      setPasso('codigo');
    } catch (error: any) {
      Alert.alert('Não foi possível enviar', mensagemErro(error, 'Tente novamente em alguns minutos.'));
    } finally {
      setCarregando(false);
    }
  };

  const trocarSenha = async () => {
    const e: Record<string, string> = {};
    if (!/^\d{6}$/.test(codigo.trim())) e.codigo = 'O código tem 6 números';
    if (senha.length < 6) e.senha = 'A senha precisa ter pelo menos 6 caracteres';
    else if (senha !== confirmacao) e.confirmacao = 'As senhas não são iguais';
    setErros(e);
    if (Object.keys(e).length) return;

    setCarregando(true);
    try {
      await api.post('/auth/redefinir-senha', { email: email.trim(), codigo: codigo.trim(), novaSenha: senha });
      Alert.alert('Senha alterada', 'Agora é só entrar com a sua nova senha.', [
        { text: 'Entrar', onPress: () => router.replace('/(auth)/login') },
      ]);
    } catch (error: any) {
      Alert.alert('Não foi possível alterar', mensagemErro(error, 'Confira o código e tente de novo.'));
    } finally {
      setCarregando(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
      <View style={styles.screen}>
        <TouchableOpacity
          onPress={() => (passo === 'codigo' ? setPasso('email') : router.back())}
          style={styles.voltar}
          hitSlop={12}
        >
          <MaterialIcons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>

        <View style={styles.header}>
          <View style={styles.iconWrap}>
            <MaterialIcons name={passo === 'email' ? 'lock-reset' : 'mark-email-read'} size={40} color={Colors.primary.DEFAULT} />
          </View>
          <Text style={styles.title}>{passo === 'email' ? 'Esqueci minha senha' : 'Crie uma nova senha'}</Text>
          <Text style={styles.subtitle}>
            {passo === 'email'
              ? 'Informe o e-mail da sua conta. Vamos enviar um código para você criar uma nova senha.'
              : `Se houver uma conta com ${email.trim()}, enviamos um código de 6 números. Ele vale por 15 minutos. Olhe também a caixa de spam.`}
          </Text>
        </View>

        {passo === 'email' ? (
          <View style={styles.form}>
            <Input
              label="E-mail"
              placeholder="Digite seu e-mail"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={email}
              onChangeText={setEmail}
              error={erros.email}
            />
            <Button title="Enviar código" onPress={enviarCodigo} isLoading={carregando} style={styles.submit} />
          </View>
        ) : (
          <View style={styles.form}>
            <Input
              label="Código"
              placeholder="000000"
              keyboardType="number-pad"
              maxLength={6}
              value={codigo}
              onChangeText={(t: string) => setCodigo(t.replace(/\D/g, ''))}
              error={erros.codigo}
            />
            <View style={styles.passwordWrap}>
              <Input
                label="Nova senha"
                placeholder="Pelo menos 6 caracteres"
                secureTextEntry={!mostrarSenha}
                value={senha}
                onChangeText={setSenha}
                error={erros.senha}
              />
              <TouchableOpacity onPress={() => setMostrarSenha(!mostrarSenha)} style={styles.eyeButton}>
                <MaterialIcons name={mostrarSenha ? 'visibility' : 'visibility-off'} size={22} color="#9CA3AF" />
              </TouchableOpacity>
            </View>
            <Input
              label="Confirme a nova senha"
              placeholder="Digite a senha de novo"
              secureTextEntry={!mostrarSenha}
              value={confirmacao}
              onChangeText={setConfirmacao}
              error={erros.confirmacao}
            />
            <Button title="Salvar nova senha" onPress={trocarSenha} isLoading={carregando} style={styles.submit} />
            <TouchableOpacity onPress={enviarCodigo} disabled={carregando} style={styles.reenviar}>
              <Text style={styles.reenviarText}>Não recebeu? Enviar outro código</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: { flexGrow: 1, backgroundColor: Colors.background, paddingBottom: 24 },
  screen: { flex: 1, paddingHorizontal: 24, paddingTop: 48, paddingBottom: 24 },
  voltar: { alignSelf: 'flex-start', padding: 4, marginBottom: 8 },
  header: { alignItems: 'center', marginBottom: 32 },
  iconWrap: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: 'rgba(227,124,150, 0.20)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  title: { fontSize: 26, fontWeight: '800', color: Colors.text, marginBottom: 8, textAlign: 'center' },
  subtitle: { color: '#6B7280', textAlign: 'center', maxWidth: 320, lineHeight: 20 },
  form: { width: '100%', gap: 20 },
  passwordWrap: { position: 'relative' },
  eyeButton: { position: 'absolute', right: 16, top: 44, padding: 6 },
  submit: { marginTop: 12, backgroundColor: Colors.primary.DEFAULT },
  reenviar: { alignItems: 'center', paddingVertical: 8 },
  reenviarText: { fontSize: 14, fontWeight: '700', color: Colors.primary.DEFAULT },
});
