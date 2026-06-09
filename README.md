# AquaReport — Denúncia de Problemas Hídricos

Aplicativo React Native com Expo Go para registrar denúncias de problemas hídricos com foto, localização, mapa, feed comunitário, histórico de resolução, gamificação e persistência no Supabase.

## Funcionalidades entregues

- Login e cadastro com Supabase Auth.
- API funcionando via Supabase JS Client: `select`, `insert`, `update` e upload de imagem.
- Banco PostgreSQL no Supabase com Row Level Security.
- Upload de imagens no Supabase Storage.
- Uso da câmera via `expo-image-picker` com `launchCameraAsync`.
- GPS/geolocalização via `expo-location`.
- Mapa com marcadores e círculos de intensidade usando `react-native-maps`.
- Feed comunitário com denúncias públicas.
- Histórico de resolução e gamificação por pontos.
- Notificação local ao registrar denúncia.
- Interface moderna e responsiva para telas menores.

## 1. Criar projeto no Supabase

1. Acesse o Supabase e crie um novo projeto.
2. Abra **SQL Editor**.
3. Copie todo o conteúdo de `supabase/schema.sql` e execute.
4. Em **Authentication > Providers > Email**, para apresentação rápida, você pode desativar a confirmação de e-mail.
5. Copie a **Project URL** e a **anon public key** em **Project Settings > API**.

## 2. Configurar variáveis de ambiente

Copie o arquivo de exemplo:

```bash
cp .env.example .env
```

Preencha:

```bash
EXPO_PUBLIC_SUPABASE_URL=https://SEU-PROJETO.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=SUA_CHAVE_ANON_PUBLIC
```

## 3. Instalar dependências

Use Node.js compatível com o SDK atual do Expo. Depois rode:

```bash
npm install
npx expo install --fix
```

O `npx expo install --fix` ajusta versões de pacotes nativos do Expo para reduzir erro de incompatibilidade com Expo Go.

## 4. Rodar no Expo Go

```bash
npx expo start --clear
```

Abra o app **Expo Go** no celular e escaneie o QR Code.

## 5. Demonstração sugerida para apresentação

1. Abrir o app no Expo Go.
2. Criar conta ou fazer login.
3. Tirar foto de uma ocorrência.
4. Autorizar localização.
5. Enviar denúncia.
6. Mostrar no Supabase: tabela `reports` recebeu o registro.
7. Mostrar no Supabase Storage: bucket `reports` recebeu a imagem.
8. Abrir o mapa: o ponto aparece com círculo de intensidade.
9. Abrir feed: a denúncia aparece para a comunidade.
10. Abrir perfil: marcar denúncia como resolvida e mostrar aumento de pontos.

## Observação sobre push notifications

Em Expo Go, este projeto usa notificação local ao registrar denúncia. Push remoto de produção no Android exige development build/EAS em versões recentes do Expo, então para a apresentação em Expo Go a notificação local é a opção mais segura.

## Estrutura

```text
App.js
src/
  components/
  lib/
  screens/
  utils/
supabase/schema.sql
```
