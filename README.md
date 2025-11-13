# bot de WhatsApp com LMStudio e PLN.

Este projeto é um bot de WhatsApp desenvolvido pelo aluno João Pedro para a disciplina de Processamento de Linguagem Natural (PLN) do curso de Desenvolvimento de Software Multiplataforma (DSM) da Fatec Franca - Dr. Thomaz Novelino. O bot utiliza o **LM Studio** para processar a linguagem e responder a perguntas de forma dinâmica, com base em uma base de conhecimento local.

## ✨ Funcionalidades

O bot cumpre os seguintes requisitos da atividade:

* **Respostas Dinâmicas:** O bot responde perguntas de um domínio específico (definido nos arquivos `.txt` da pasta `knowledge`).
* **Base de Conhecimento:** A base de conhecimento é carregada dinamicamente de arquivos de texto.
* **Menu de Ajuda:** O comando `/ajuda` exibe um resumo de como o bot funciona.

Funcionalidade Extra requisitada pelo professor Erik para ganhar um ponto extra.
* **Ponto Extra - Modo Hacker:** O comando `/hacker [idioma]` permite que o usuário altere o idioma de resposta do bot (ex: `/hacker en` para inglês).

## 🛠️ Tecnologias Utilizadas

* **Node.js** (v20.10.0+ - com suporte a Módulos ES)
* **@whiskeysockets/baileys:** Para a conexão com a API do WhatsApp.
* **LM Studio:** Como servidor local de LLM (Large Language Model) para PLN.
* **Axios:** Para fazer as requisições HTTP para o servidor do LM Studio.

## 🚀 Como Executar o Projeto

**Pré-requisitos:**
1.  **Node.js:** Versão `v20.10.0` ou superior.
2.  **LM Studio:** Instalado e configurado.

### 1. Configuração do Ambiente

1.  Clone este repositório.
2.  Instale as dependências:
    ```bash
    npm install
    ```
3.  Garanta que o `package.json` está configurado para `ES Modules`:
    ```json
    {
      "type": "module"
    }
    ```

### 2. Configuração do LM Studio

1.  Abra o LM Studio.
2.  Baixe um modelo de chat (ex: `Phi-3-mini` ou `Gemma 2B`).
3.  Vá para a aba "Local Server" **(<->)**.
4.  Carregue o modelo.
5.  Inicie o servidor (`Start Server`) na porta `1234`.

```markdown
# Bot WhatsApp — Integração com LM Studio para PLN

Este repositório contém um bot de WhatsApp desenvolvido como atividade prática para a disciplina de Processamento de Linguagem Natural (PLN). O bot faz consultas a um modelo local (LM Studio) e responde utilizando uma base de conhecimento composta por arquivos de texto.

**Visão geral do funcionamento**
- O bot monitora mensagens recebidas no WhatsApp e encaminha a entrada do usuário ao LM Studio junto com o conteúdo carregado da pasta `knowledge/`.
- O LM Studio gera uma resposta baseada na base de conhecimento e nas instruções de prompt; o bot então envia essa resposta de volta ao usuário.

**Recursos implementados**
- Respostas contextuais a partir de arquivos `.txt` em `knowledge/`.
- Comando de ajuda: `/ajuda` — resumo dos comandos disponíveis.
- Modo de alteração de idioma: `/hacker [idioma]` — salva a preferência de idioma por usuário em `user_states.json`.

## Preparação rápida (requisitos)
- Node.js 20.10.0 ou superior
- LM Studio instalado localmente e com um modelo carregado

## Instalação e execução (passos mínimos)
1. Na raiz do projeto, instale dependências:
```powershell
npm install
```
2. Confirme que o `package.json` contém `"type": "module"` (já configurado neste projeto).
3. Inicie o LM Studio e execute o servidor local (porta padrão usada: `1234`).

## Configurando o LM Studio
1. Abra o LM Studio e carregue um modelo de chat compatível (ex.: `Phi-3-mini`, `Gemma 2B`).
2. Ative o servidor local na interface do LM Studio e observe a porta (padrão: `1234`).
3. Se o servidor usar outra rota/endpoint, ajuste a constante `LM_SERVER` em `bot.js`.

## Personalizando o bot
- `knowledge/` — coloque arquivos `.txt` com fatos, FAQs, regras do domínio ou qualquer conteúdo que o bot deva conhecer.
- `bot.js` — edite o array `numerosAutorizados` para limitar quem pode interagir com o bot (formato: `+5511999999999`). Se o array ficar vazio, o scaffold permite todos os números.
- `user_states.json` — armazena preferências por usuário (por exemplo: idioma definido via `/hacker`).

## Comandos disponíveis
- `/ajuda` — exibe instruções rápidas e comandos.
- `/hacker [idioma]` — seta o idioma das respostas para o usuário (ex.: `/hacker en`).

## Como iniciar o bot (exemplo)
Defina a variável de ambiente `LM_SERVER` caso precise apontar para outro host/porta e então execute:
```powershell
#$env:LM_SERVER = 'http://127.0.0.1:1234' # opcional
npm start
```

## Observações e dicas
- O endpoint e o payload que o `bot.js` usa para conversar com o LM Studio podem variar conforme a versão do LM Studio e o modelo escolhido. Se as respostas não funcionarem, verifique os logs e ajuste o método `askLM` em `bot.js` para corresponder à API do seu servidor local.
- A pasta `auth_info/` será criada pelo Baileys após a primeira autenticação; ela contém credenciais temporárias e está listada no `.gitignore`.
- `user_states.json` também está no `.gitignore` por padrão para evitar vazar preferências locais.

---
Se quiser, eu posso ajustar o `askLM` em `bot.js` para o formato exato da sua instalação do LM Studio — envie o exemplo de request/response que seu servidor retorna.
```