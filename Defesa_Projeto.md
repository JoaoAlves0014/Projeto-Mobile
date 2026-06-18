# Guia de Apresentação e Defesa do Projeto CineLog

Este documento contém os principais argumentos e decisões arquiteturais tomadas durante o desenvolvimento do aplicativo **CineLog**, servindo como um roteiro de respostas caso seu professor questione suas escolhas técnicas.

---

## 1. Por que escolher TypeScript ao invés de JavaScript puro?

**Resposta sugerida:**
"Escolhi o TypeScript porque ele adiciona uma camada de segurança ao código (tipagem estática). Em um aplicativo que consome várias APIs externas (como a do TMDB), saber exatamente o formato dos dados que estamos recebendo (quais campos são strings, arrays ou números) evita o erro clássico de `undefined is not an object` em tempo de execução. Além disso, o TypeScript melhora drasticamente a produtividade, pois o editor de código (VS Code) consegue oferecer autocompletar inteligente e avisar de erros antes mesmo de testarmos o app no celular."

## 2. Por que usar o Expo (e o Expo Router) ao invés do React Native CLI tradicional?

**Resposta sugerida:**
"O Expo foi escolhido por acelerar muito o fluxo de desenvolvimento. Ele abstrai configurações complexas nativas do Android e iOS, permitindo testar o aplicativo diretamente no celular (via Expo Go) sem precisar configurar o Android Studio ou o Xcode. Além disso, utilizamos a versão mais moderna do Expo que traz o **Expo Router**, uma forma de navegação baseada em arquivos e pastas (parecido com o Next.js na web), o que deixou a estrutura do projeto muito mais limpa e intuitiva de navegar."

## 3. Como funciona a lógica de 'Minhas Avaliações' (Mock HTTP)?

**Resposta sugerida:**
"O requisito pedia que fossem feitas requisições reais HTTP usando os métodos POST, PUT e DELETE. Como a API do TMDB que usamos para listar os filmes não permite que a gente poste avaliações customizadas nela sem um fluxo complexo de chaves, criei um serviço simulado (Mock Backend) utilizando a API pública do *JSONPlaceholder*. Toda vez que avaliamos, editamos ou excluímos uma nota no app, ele de fato faz as chamadas `fetch` com os verbos POST, PUT e DELETE, cumprindo a exigência técnica de consumir uma API externa para escrita."

## 4. Por que usar a Context API e AsyncStorage ao invés do Redux para estado?

**Resposta sugerida:**
"Dado o escopo deste projeto acadêmico (que não tem um backend complexo com milhões de usuários simultâneos), o Redux traria muita complexidade e *boilerplate* (código repetitivo) desnecessário. A Context API nativa do React foi mais que suficiente para espalhar os dados do usuário, sua lista (watchlist) e suas avaliações pelo aplicativo inteiro. O `AsyncStorage` entrou como a peça chave para fazer a persistência local, ou seja, salvar essas informações na memória do celular para que os dados não sumam ao fechar o aplicativo."

## 5. Como você construiu a interface e por que não usar bibliotecas de componentes prontas?

**Resposta sugerida:**
"Decidi construir a interface do zero usando o `StyleSheet` nativo para ter total controle sobre o design premium que eu queria alcançar (inspirado em plataformas de streaming como Netflix e Ingresso.com). Utilizei temas consistentes com paletas bem definidas (como o *Midnight Navy* no fundo e *Amber* para destaque) e abusei da componentização (ex: criei arquivos isolados para `MediaCard`, `MediaRow` e `StarRating`). Isso manteve o código super organizado e fácil de dar manutenção."

## 6. Como funciona a Geolocation e a recomendação de Cinemas?

**Resposta sugerida:**
"Utilizamos as bibliotecas `expo-location` para pedir permissão e pegar as coordenadas GPS (latitude e longitude) do aparelho do usuário em tempo real, e o `react-native-maps` para plotar essas informações em um mapa interno na tela. Para a busca dos cinemas em si, implementei um botão que aplica *Deep Linking* (`Linking.openURL`), redirecionando o usuário para o Google Maps nativo já focado nas coordenadas dele e com o filtro 'cinemas' aplicado. Isso entrega uma experiência muito mais confiável e rica em dados usando a tecnologia do próprio Google."

---

*Boa sorte na apresentação do seu projeto! Você domina todos esses tópicos e tem um código de excelente qualidade para mostrar.*
