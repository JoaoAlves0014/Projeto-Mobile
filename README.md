# 🎬 CineLog

CineLog é um aplicativo mobile focado na descoberta e catalogação de filmes e séries, desenvolvido em **React Native** com **Expo**. Ele funciona como um diário pessoal onde o usuário pode avaliar as obras que assistiu, criar listas de interesses e receber recomendações customizadas com base nas suas notas.

O app consome dados reais da [The Movie Database (TMDB) API](https://developer.themoviedb.org/docs), entregando pôsteres, sinopses e elencos atualizados de conteúdos em alta.

---

## ✨ Funcionalidades Principais

* **Catálogo Atualizado:** Filmes e séries em alta, tendências da semana e conteúdos mais populares.
* **Sistema de Avaliação:** Dê notas de 1 a 5 estrelas e adicione comentários sobre os títulos. O projeto realiza requisições HTTP (POST, PUT, DELETE) para um mock backend a cada avaliação.
* **Autenticação:** O painel de avaliação é protegido por uma rota simulada de Login.
* **Trailers:** Assista ao trailer oficial direto do YouTube através do botão de detalhes do filme/série.
* **Cinemas Próximos (Geolocalização):** Aba com mapa focado no usuário (`react-native-maps` e `expo-location`), permitindo abrir o Google Maps para buscar cinemas na região.
* **Motor de Recomendação Local:** Baseado nas suas notas mais altas (acima de 4 estrelas) e nos gêneros que você marca no perfil, o app sugere conteúdos personalizados na tela inicial.
* **Minha Lista (Watchlist):** Salve títulos para assistir depois e marque-os como "Assistidos" posteriormente.
* **Busca Unificada:** Pesquise por filmes e séries na mesma barra de busca com filtros de categoria.
* **Persistência de Dados:** Todo o seu histórico, lista e perfil ficam salvos localmente no dispositivo via AsyncStorage.

## 🛠️ Tecnologias Utilizadas

* **Framework:** React Native + Expo (SDK 51+)
* **Navegação:** Expo Router (File-based routing)
* **Gerenciamento de Estado:** React Context API + useReducer
* **Armazenamento:** AsyncStorage
* **Dados e Imagens:** TMDB API (The Movie Database) & JSONPlaceholder (para requisições mockadas de POST/PUT/DELETE)
* **Localização e Mapas:** `expo-location`, `react-native-maps`, e navegação para Google Maps via `Linking`
* **Estilização e Ícones:** StyleSheet nativo, Design Glassmorphism (tema Midnight Navy) e `@expo/vector-icons`

---

## 🚀 Como Executar o Projeto Localmente

### 1. Pré-requisitos
Antes de começar, certifique-se de que você tem instalado na sua máquina:
- [Node.js](https://nodejs.org/en/) (recomendado versão LTS)
- O aplicativo **Expo Go** no seu celular (disponível na App Store ou Google Play).

### 2. Clonando e instalando

Abra o seu terminal e clone este repositório:
```bash
git clone https://github.com/JoaoAlves0014/Projeto-Mobile.git
```

Entre na pasta do projeto:
```bash
cd Projeto-Mobile
```

Instale todas as dependências:
```bash
npm install
```

### 3. Executando o App

Para iniciar o servidor de desenvolvimento e testar no seu celular:

```bash
# Para rodar na rede local (Recomendado, certifique-se que PC e celular estão no mesmo Wi-Fi)
npx expo start --lan

# Caso precise de conexão remota (Exige token do Ngrok configurado)
npx expo start --tunnel
```

Quando o comando for executado, um **QR Code** aparecerá no seu terminal.
1. Abra o app do **Expo Go** no seu celular.
2. Se você usa Android, clique em "Scan QR Code". Se usa iPhone, abra a câmera normal do celular e aponte para o QR Code (ele abrirá o Expo).
3. Aguarde o download do bundle (uma barrinha verde carregará no app) e o app abrirá!

---

*Desenvolvido para fins de estudo acadêmico (Desenvolvimento de Aplicativos para Dispositivos Móveis).*
