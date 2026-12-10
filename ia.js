// Pede ao Gemini (Google) frases criadas a partir da atividade e do porquê.
// A chave é da própria pessoa e fica só no navegador dela. Nunca vai para os arquivos do app.
// Documentação: https://ai.google.dev/gemini-api/docs

const GEMINI = {
  url: 'https://generativelanguage.googleapis.com/v1beta/interactions',
  modelo: 'gemini-3.5-flash-lite',   // o mais rápido do plano grátis; "pensa" o mínimo por padrão
  esperaMs: 60000
};

function montarPedido(dados) {
  return [
    'Você é a voz de um aplicativo de foco. A pessoa se distraiu e você a chama de volta.',
    'Atividade dela: ' + JSON.stringify(dados.atividade),
    'Por que é importante para ela: ' + JSON.stringify(dados.porque),
    'Crie frases em português do Brasil, em linguagem neutra e sem regionalismos.',
    'Imagine cenas e ganhos concretos a partir da motivação. Nunca copie as palavras dela em sequência.',
    'Nunca culpe, humilhe ou ameace. Não use emojis.',
    '"curtas": 10 frases de até 60 letras. "fortes": 4 frases mais firmes, de 80 a 160 letras.',
    'Responda só com JSON: {"curtas": [...], "fortes": [...]}'
  ].join('\n');
}

// Junta o texto que veio na resposta do Google.
function textoDaResposta(resposta) {
  if (resposta.output_text) return resposta.output_text;
  return (resposta.steps || [])
    .filter(p => p.type === 'model_output')
    .flatMap(p => p.content || [])
    .map(c => c.text || '')
    .join('');
}

async function gerarFalas(chave, dados) {
  const limite = new AbortController();
  const relogioLimite = setTimeout(() => limite.abort(), GEMINI.esperaMs);
  const lista = { type: 'array', items: { type: 'string' } };
  try {
    const r = await fetch(GEMINI.url, {
      method: 'POST',
      signal: limite.signal,
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': chave },
      body: JSON.stringify({
        model: GEMINI.modelo,
        input: montarPedido(dados),
        store: false,   // pede ao Google para não guardar a conversa
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: { type: 'object', properties: { curtas: lista, fortes: lista }, required: ['curtas', 'fortes'] }
        }
      })
    });
    if (!r.ok) {
      if (r.status === 429) throw new Error('o limite grátis acabou por agora');
      if ([400, 401, 403].includes(r.status)) throw new Error('o Google recusou a chave (erro ' + r.status + ')');
      throw new Error('o Google respondeu com erro ' + r.status);
    }
    const falas = lerRespostaIA(textoDaResposta(await r.json()), dados);
    if (!falas) throw new Error('a resposta veio incompleta');
    return falas;
  } catch (erro) {
    if (erro.name === 'AbortError') throw new Error('a IA demorou demais');
    if (erro instanceof TypeError) throw new Error('sem conexão com o Google');
    throw erro;
  } finally {
    clearTimeout(relogioLimite);
  }
}
