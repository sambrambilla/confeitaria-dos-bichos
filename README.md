# Confeitaria dos Bichos

Três clientes em sequência: Noodle, Raposa Insone e Lagartixa Branca. HTML, CSS e JavaScript puros, sem build.

- Publicar: a raiz como está (Vercel, Framework "Other", sem comando de build).
- Ver no computador: `python3 -m http.server` nesta pasta e abrir `http://localhost:8000`.
- Trocou um PNG? Aumente a `VERSAO` em `sw.js`. Mudança de código entra sozinha.
- Poses: `assets/personagens/<bicho>/<pose>.png`. Pose nova entra em `FICHAS` e em `GESTOS`.
- Câmera: `alvoCamera()` diz o enquadramento de cada passo. O pedido, os botões e os adesivos ficam presos na tela (`desHUD`).
- Próximos clientes: lista `CLIENTES` e fichas `FICHAS`, no começo de `js/jogo.js`.

## Versão 5 (30/12)
- Consertos do teste do Alfred: glacê cobre em 2 passadas, ingrediente espalha na tigela, pote e sacos pegam de qualquer ponto, Bun pisca só com os olhos, celular em pé desenha o jogo deitado, álbum escolhe o cliente enquanto o bolo não começou.
- Loja (botão da lojinha ou toque no cofrinho): vestir, cozinha, sabores e enfeites, decoração. Preços do item 9. Dois toques para comprar, nada se gasta.
- Guardado em `confeitaria.loja` = `{ tem: [ids], usa: { bun, unicorcio, glace, dec, massa, deco } }`.
- Roupas em vetor provisório: `ROUPA` (desenho) e `ANCORAS` (ponto do corpo por pose) em `js/jogo.js`.

## Versão 6 (30/12)
- Perfis Jolie e Cecília (tela de escolha ao abrir; botão com a inicial troca). Cada uma tem moedas, álbum, estrelas e loja próprios: chaves `confeitaria.<perfil>.*`. O que existia antes foi copiado para as duas.
- Dificuldade em `DIF`: Jolie encaixe 80, dica 4 s, até 3 enfeites, 1 travessura; Cecília encaixe 50, dica 8 s, 1 enfeite a mais (até 5), até 3 travessuras e relógio (entrega em até 60 s paga 50% a mais, sem punição).
- Placar das duas lado a lado no álbum. Desafio do dia: um dos três primeiros fregueses, pela data, paga em dobro na primeira entrega.
- Produtos na loja (aba 5): biscoito 200, brigadeiro 350, sorvete 500, panqueca 700, suco 900. Cada um libera um freguês: Lampinho, Ursolino, Pelicano, Rainha Abelha, Sapo Treinador. Sorvete e suco usam geladeira no lugar do forno.
- Travessuras novas (`distrai`): Ursolino vira de costas, Abelha sai voando, Sapo fica pulando. Um toque resolve e vale a estrela.
- `sw.js` refeito (estava vazio desde a v4: o jogo não funcionava sem internet).

## Versão 7 (30/12): menos espera
Rodada medida com robô: de 40 s para 22 s. Tocar no forno aviva o fogo e adianta (13% por toque); um toque na forma já põe no forno; mexer com toque pede 8 (6 com colher, 4 com batedeira); tocar durante chegada, entrega e festa acelera 3x, e freguês repetido já vai 1,5x; Raposa cochila só 1 vez (Jolie) ou 3 (Cecília); produto paga mais (`PAGA`).

## Versão 8 (30/12): aviso de atualização
`versao.json` ({"v":N}) e `VERSAO` em `js/jogo.js` andam juntos. O jogo consulta o arquivo ao abrir, a cada 2 min e ao voltar para a aba; se o número for maior, aparece um presente piscando (só entre um bolo e outro). O toque recarrega. A CADA VERSÃO NOVA: subir os dois números.

## Versão 9 (31/12): poses novas e arquivos na raiz
- Tudo na raiz, como no repositório: index.html, estilo.css, jogo.js, sw.js, versao.json e um PNG por bicho e pose (`<bicho>-<pose>.png`). Não há mais pastas css/, js/ nem assets/.
- Poses ligadas: bun-espirro (farinha entra), bun-ovo (ovo entra), bun-leite (leite entra), bun-lingua (fim da mistura), bun-sujo-glace (glacê rosa ou morango respinga, fica até o fim da fase), unicorcio-comemorando (festa), unicorcio-piscando (piscadela a cada 7 a 10 s e ao toque), unicorcio-base de perninhas no lugar da antiga.
- PARA PUBLICAR: copiar TODOS os arquivos do zip para a raiz do repositório, por cima. sw.js e versao.json são novos e precisam ir junto.

## Versão 10 (31/12): bichos participam, mesa, falas, fregueses livres
- Bun anda pela cozinha (`bunVai`): fica ao lado do ingrediente, acompanha até a tigela, fica ao lado da tigela na mistura, ao lado do forno assando (abana junto) e volta para a bandeja.
- Unicórsio leva o doce nas costas até a mesa do freguês, comemora quando o bolo sai do forno.
- Mesa com toalha na frente do freguês; o doce chega em tamanho de mesa. A criança serve: cada toque corta e leva um pedaço (3 pedaços). Parada, a fatia vai sozinha.
- Balão de fala com o NOME do freguês e o pedido por escrito, com botão verde de seguir (ou toque; sozinho em 8 s). Agradecimento em balão na festa. Nomes no álbum e na escolha de perfil. O jogo passou a ter texto, por decisão do Sam.
- Todos os 8 fregueses vêm desde o começo. A loja vende RECEITAS (`RECEITAS`); cada freguês pede, ao acaso, uma das receitas que a cozinha já tem. Álbum: um cartão por freguês, com o último doce.

## Versão 11 (31/12): biscoito com rolo e forminha; próximo freguês sozinho
- Biscoito: depois de mexer, a massa vira uma bola na tábua em frente ao forno. Arrastar o rolo de um lado para o outro (ou tocar, 6 toques) abre a massa; um toque desce a forminha e corta; aí segue para o forno. Estado em `F.rolo`.
- Fim da fase: se ninguém tocar por 6 s, o próximo freguês entra sozinho (anel verde em volta do botão). Qualquer toque reinicia a contagem.

## Versão 12 (31/12): os quatro produtos com passo próprio; botão de atualizar
- Passo antes do forno ou da geladeira (`EXTRA`, estado em `F.rolo`): brigadeiro mexe a panela em círculo (ou 7 toques); suco gira o liquidificador (ou 7 toques); sorvete empilha 3 bolas na casquinha, uma por toque, e a torre balança; panqueca vira 3 no ar, uma por toque, e empilha.
- Botão de atualizar sempre na tela (abaixo do perfil): dois toques recarregam buscando tudo de novo na rede. Com versão nova no ar ele vira o presente piscando, de um toque.
- Conserto: os três quadrinhos do pedido ficavam com o desenho do pedido anterior quando o mesmo freguês voltava com outra receita.

## Versão 13 (31/12): café, cookie e cupcake de chocolate de graça (pedidos da Jolie)
- Café: pó, leite e açúcar; mexer; passar o café (três toques: a chaleira despeja, pinga do coador, a xícara enche); esquentar; espuma e pau de canela.
- Cookie (era o biscoito de 200 moedas): agora de graça, com rolo e forminha. Quem tinha comprado recebe as 200 de volta, uma vez.
- Cupcake de chocolate: receita nova de graça.
- De graça desde o começo: cupcake de morango, cupcake de chocolate, bolo de canela, café e cookie. Na loja: brigadeiro 350, sorvete 500, panqueca 700, suco 900.

## Versão 14 (31/12): todas as receitas de graça
As nove receitas entram no sorteio desde o começo, sem comprar: cupcake de morango, cupcake de chocolate, bolo de canela, café, cookie, brigadeiro, sorvete, panqueca e suco. A aba de receitas saiu da loja; quem tinha comprado alguma recebe as moedas de volta, uma vez. A loja ficou com vestir, cozinha, sabores e enfeites, e decoração.
