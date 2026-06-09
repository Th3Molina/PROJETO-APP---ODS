# Roteiro de apresentação — AquaReport

## 1. Ideia do app

O AquaReport é um aplicativo comunitário para denunciar problemas hídricos, como vazamentos, rios poluídos, bueiros entupidos e esgoto a céu aberto. O usuário tira uma foto, o app captura a localização automaticamente e mostra a denúncia no mapa para a comunidade.

## 2. Requisitos atendidos

- React Native + Expo Go: o app roda pelo QR Code do Expo.
- API funcionando: comunicação com Supabase para autenticação, banco e storage.
- Câmera: registro fotográfico da ocorrência.
- Mapa/localização: GPS e marcação da denúncia no mapa.
- Banco de dados: Supabase PostgreSQL com persistência online.
- Interface moderna: cards, abas, tema visual e fluxo simples.
- Responsividade: telas com ScrollView, cards flexíveis e componentes adaptáveis.
- Extras: login, upload de imagens, notificações locais, gamificação e histórico.

## 3. Demonstração prática

1. Fazer login.
2. Clicar em Denunciar.
3. Tirar uma foto.
4. Capturar GPS.
5. Escolher tipo e gravidade.
6. Enviar denúncia.
7. Mostrar a notificação local.
8. Abrir o mapa e ver o marcador.
9. Abrir o feed da comunidade.
10. Abrir o perfil, marcar como resolvida e mostrar a pontuação.
11. Abrir o Supabase e mostrar a linha salva em `reports` e a foto no bucket `reports`.

## 4. Explicação técnica

O aplicativo usa React Native com Expo. Para acessar recursos do celular, usa `expo-image-picker` para câmera, `expo-location` para GPS, `react-native-maps` para mapa e `expo-notifications` para notificação local. A camada de API e banco foi feita com Supabase: Auth para login, PostgreSQL para denúncias e Storage para imagens.

## 5. Diferenciais

- Mapa com círculos de intensidade simulando heatmap.
- Histórico de resolução das denúncias.
- Sistema de pontos para incentivar usuários.
- Feed público de ocorrências da comunidade.
