import fs from 'fs';
import path from 'path';
import axios from 'axios';
import { makeWASocket, useMultiFileAuthState, fetchLatestBaileysVersion } from '@whiskeysockets/baileys';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configurações
const LM_SERVER = process.env.LM_SERVER || 'http://127.0.0.1:1234';
const KNOWLEDGE_DIR = path.join(__dirname, 'knowledge');
const USER_STATES_FILE = path.join(__dirname, 'user_states.json');

// Adicione aqui os números autorizados (formato: +5511999999999)
const numerosAutorizados = [
  // Exemplo: '+5511999999999'
];

// Carrega/garante arquivo de estados
function readUserStates() {
  try {
    const raw = fs.readFileSync(USER_STATES_FILE, 'utf8');
    return JSON.parse(raw || '{}');
  } catch (err) {
    return {};
  }
}

function writeUserStates(states) {
  fs.writeFileSync(USER_STATES_FILE, JSON.stringify(states, null, 2));
}

// Carrega base de conhecimento (concatena todos os .txt)
function loadKnowledge() {
  if (!fs.existsSync(KNOWLEDGE_DIR)) return '';
  const files = fs.readdirSync(KNOWLEDGE_DIR).filter(f => f.endsWith('.txt'));
  return files.map(f => fs.readFileSync(path.join(KNOWLEDGE_DIR, f), 'utf8')).join('\n\n');
}

const knowledgeBase = loadKnowledge();

// Função que pergunta ao LM Studio (ajuste o endpoint conforme seu servidor LM Studio)
async function askLM(prompt, lang = 'pt') {
  try {
    const payload = {
      prompt: prompt,
      // Campos abaixo são exemplos; ajuste conforme a API do seu servidor LM Studio
      max_tokens: 600,
      temperature: 0.2,
      language: lang
    };
    // Endpoint genérico, ajuste se necessário
    const url = `${LM_SERVER}/v1/generate`;
    const res = await axios.post(url, payload, { timeout: 20000 });
    // Tenta retornar texto de forma segura
    if (res.data?.output) return res.data.output;
    if (res.data?.choices?.[0]?.text) return res.data.choices[0].text;
    return JSON.stringify(res.data);
  } catch (err) {
    return `Erro ao contatar LM Studio: ${err.message}`;
  }
}

// Mensagem de ajuda
function helpText() {
  return `Comandos disponíveis:\n/ajuda - Mostra esta ajuda\n/hacker [idioma] - Define o idioma de resposta (ex: /hacker en)`;
}

// Inicia conexão com WhatsApp via Baileys
async function startBot() {
  console.log('Iniciando bot...');
  const { version } = await fetchLatestBaileysVersion();
  const { state, saveCreds } = await useMultiFileAuthState('auth_info');
  const sock = makeWASocket({ version, auth: state });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('messages.upsert', async m => {
    try {
      const messages = m.messages;
      if (!messages || !messages.length) return;
      const msg = messages[0];
      if (!msg.message || msg.key.fromMe) return;
      const from = msg.key.remoteJid;
      const sender = (msg.key.participant || from).replace(/:\d+@.+$/,'');
      const text = msg.message.conversation || msg.message?.extendedTextMessage?.text || '';

      // Checa números autorizados (se lista vazia, permite todos - ajuste conforme necessidade)
      if (numerosAutorizados.length && !numerosAutorizados.includes(sender)) {
        await sock.sendMessage(from, { text: 'Número não autorizado.' });
        return;
      }

      if (text.startsWith('/ajuda')) {
        await sock.sendMessage(from, { text: helpText() });
        return;
      }

      if (text.startsWith('/hacker')) {
        const parts = text.split(/\s+/);
        const lang = parts[1] || 'pt';
        const states = readUserStates();
        states[sender] = { lang };
        writeUserStates(states);
        await sock.sendMessage(from, { text: `Idioma alterado para: ${lang}` });
        return;
      }

      // Consulta padrão: junta base de conhecimento + pergunta
      const states = readUserStates();
      const userLang = (states[sender]?.lang) || 'pt';
      const prompt = `Base de conhecimento:\n${knowledgeBase}\n\nPergunta (responda em ${userLang}): ${text}`;
      const resposta = await askLM(prompt, userLang);
      await sock.sendMessage(from, { text: resposta.toString().slice(0, 6500) });
    } catch (err) {
      console.error('Erro ao processar mensagem:', err);
    }
  });

  sock.ev.on('connection.update', (update) => {
    console.log('Connection update:', update.connection || update);
  });

  console.log('Bot iniciado. Aguarde QR code no terminal para autenticar (se necessário).');
}

// Garante existência de user_states.json
if (!fs.existsSync(USER_STATES_FILE)) fs.writeFileSync(USER_STATES_FILE, JSON.stringify({}));

// Start
startBot().catch(err => {
  console.error('Falha ao iniciar o bot:', err);
  process.exit(1);
});
