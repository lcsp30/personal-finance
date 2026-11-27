# Personal Finance

Aplicativo mobile de gerenciamento financeiro pessoal desenvolvido com **React Native**, **Expo (SDK 58)**, **Expo Router** e **TypeScript**, estruturado na arquitetura **MVC + Services + Repositories** com persistência local via **AsyncStorage**.

Projeto desenvolvido por **Luis Carlos de Souza Pereira** para a avaliação final integrada das disciplinas de **Desenvolvimento para Dispositivos Móveis** e **Arquitetura de Software** (5º semestre).

## Funcionalidades

- **Dashboard**: exibição do saldo atual, total de receitas, total de despesas e resumo das últimas movimentações.
- **Cadastro e edição**: registro de receitas e despesas com descrição, valor, data (`DD/MM/AAAA`) e categorias filtradas conforme o tipo.
- **Listagem e filtros**: histórico completo com busca por descrição, categoria ou data e filtros rápidos (`Todas`, `Receitas` e `Despesas`).
- **Exclusão segura**: confirmação explícita antes de remover qualquer movimentação.
- **Persistência local**: os dados permanecem salvos no dispositivo com `AsyncStorage`.

Os diagramas de arquitetura, fluxo MVC, casos de uso e modelo de dados estão disponíveis no arquivo [`diagramas.excalidraw`](./diagramas.excalidraw).

## Pré-requisitos

- [Node.js](https://nodejs.org/) (versão LTS recomendada) e `npm`
- Aplicativo **Expo Go** instalado no celular (Android ou iOS), caso deseje executar no dispositivo físico

## Como usar após clonar o repositório

1. **Clone o repositório e acesse a pasta do projeto:**

   ```bash
   git clone https://github.com/seu-usuario/personal-finance.git
   cd personal-finance
   ```

2. **Instale as dependências:**

   ```bash
   npm install
   ```

3. **Inicie o servidor de desenvolvimento do Expo:**

   ```bash
   npx expo start
   ```

4. **Execute o aplicativo:**
   - **No celular (Expo Go)**: escaneie o QR Code exibido no terminal (Android pelo Expo Go; iOS pela câmera nativa).
   - **No navegador (Web)**: pressione `w` no terminal ou execute `npx expo start --web`.
   - **Emulador Android / Simulador iOS**: pressione `a` (Android) ou `i` (iOS) no terminal.

## Comandos úteis

```bash
npm test            # Executa os testes unitários (Repository, Service e Controller)
npx tsc --noEmit    # Verifica a tipagem TypeScript
npx expo lint       # Executa o linter do projeto
```
