# Volta pro Foco

Link: https://licionutri-sketch.github.io/hack-treino/ · Testes: https://licionutri-sketch.github.io/hack-treino/testes.html

Um app que percebe quando você se distrai, te chama de volta em voz alta e lembra **por que aquilo importa para você**.

## O problema

Em tarefas maçantes (ler, escrever, organizar a agenda, editar vídeo), o celular, outra página ou o ambiente puxam a atenção, e o trabalho vai para a noite. Quem relata isso é o Luan, nutricionista com TDAH: acontece em todo dia de trabalho. Que isso valha para muitas outras pessoas é uma hipótese.

## A solução

1. **Preparar:** o que vou fazer, por que isso é importante para mim, e como: computador, livro físico ou caderno.
2. **Focar:** em ciclos de Pomodoro ajustáveis (padrão: 4 blocos de 25 minutos, com descansos). Ficou 10 segundos distraído, uma voz te chama falando do tema do seu porquê. Demorou a voltar, ela chama mais firme. Voltou, ela elogia.
3. **Terminar:** quanto tempo você focou e quantas vezes se distraiu.

Alarme sempre igual a gente aprende a ignorar. Por isso as falas variam por tema, com elogios curtos, sem repetir em seguida.

## Como usar

1. Abra no Chrome ou Edge, no computador.
2. Preencha (ou toque num exemplo) e clique em **Começar**.
3. Permita a câmera e olhe para a tela por alguns segundos.
4. Para testar rápido, marque **Modo demonstração** (foco de 1 minuto).
5. Clique em **Encerrar** para ver o resumo.

## Como foi construído

- Arquitetura: `index.html` (tela), `app.js` (regras), `camera.js` (câmera), `ia.js` (Gemini), `estilo.css`, `testes.html`. Sem servidor.
- Rosto e celular são detectados com o MediaPipe, dentro do navegador. Nenhuma imagem é gravada ou enviada.
- O relógio roda num *worker* e há uma janelinha flutuante, para o app seguir funcionando enquanto você usa outras telas.
- Qualidade: testes automáticos em `testes.html`; critérios de pronto T1 a T3 em [docs/FICHA.md](docs/FICHA.md).
- Decisões:
  - [Problema escolhido](docs/adr/0001-problema-escolhido.md)
  - [Três atividades](docs/adr/0002-tres-atividades.md)
  - [Detectar o celular](docs/adr/0003-detectar-celular.md)
  - [Falas variadas e elogio](docs/adr/0004-falas-variadas.md)
  - [Voz que insiste](docs/adr/0005-voz-que-insiste.md)
  - [Pomodoro ajustável](docs/adr/0006-pomodoro.md)
  - [Falas por tema, sem IA paga](docs/adr/0007-falas-por-tema.md)
  - [IA grátis com a chave da própria pessoa](docs/adr/0008-ia-com-chave-propria.md)
- Feito por Luan, com o Claude Code escrevendo o código e o Luan definindo o problema, decidindo e conferindo cada versão. Histórico nos commits.

## Limites e próximos passos

- A IA é opcional: com uma chave grátis do Gemini colada no app, as falas são criadas a partir do seu porquê. A chave fica só no seu navegador; o texto digitado vai para o Google. Sem chave, as falas são **exemplos prontos** escolhidos por tema.
- O celular só é visto se aparecer na câmera.
- O app não sabe qual página está aberta no computador.
- Os limites de "olhar para o lado" e "para baixo" ainda precisam de ajuste com mais pessoas.
- Precisa de internet para carregar os modelos.
- Não é um tratamento para TDAH.
- Próximos passos: versão de celular e histórico dos blocos.
