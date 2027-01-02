# Gigi

## Idle Multi-Viewer para Windows 64 bits

**[Baixar a Gigi com atualizador automático](https://github.com/Simpnick/Gigi/releases/latest/download/Gigi-Viewer-Windows.zip)**

1. Abra o Idle Multi-Viewer uma vez. No ícone ao lado do relógio, escolha **Sair completamente**.
2. Extraia o ZIP inteiro, execute **Instalar.cmd** e confirme com **S**. A instalação inclui a extensão e o atualizador. Dispensa a importação manual do ZIP.
3. Abra o Viewer, selecione o jogo e deixe o perfil visível até aparecerem vida e poções. Abra a Gigi com **Alt + G**.

A automação pode iniciar caçadas, comprar poções com ouro e vender itens. Confira os ajustes por personagem. O pacote inclui o Node.js portátil e sua licença. Não exige Tampermonkey, Codex nem MCP. Para parar as atualizações, desative **Gigi-Viewer-Atualizar** no Agendador de Tarefas.

## Navegador com Tampermonkey

[Instalar ou atualizar a Gigi no Tampermonkey](https://raw.githubusercontent.com/Simpnick/Gigi/main/Gigi.user.js)

1. Instale o Tampermonkey e habilite a execução de scripts de usuário no navegador.
2. Abra o link acima e confirme a instalação. Recarregue o jogo.
3. Abra Gigi com Alt+G. A versão aparece no rodapé.

O Tampermonkey verifica atualizações pelo link da branch main, conforme o intervalo configurado na extensão. Para conferir na hora, use a verificação de atualizações do painel do Tampermonkey. Instale apenas uma cópia por navegador.

## Modo econômico automático

Em **Início → Modo econômico**, mantenha **Auto** para economizar recursos durante a caça comum. A Gigi usa o modo econômico do próprio jogo quando a equipe está estável, com cura nativa ligada e estoque suficiente. O Ultra fica fora da alternância.

A Gigi volta ao normal ao detectar perigo, estoque baixo, mudança de área, item para coletar ou novo nível. A cada dois minutos, revisa a estratégia e a oficina. A cada dez minutos, reserva um período maior para medir o rendimento. Caçadas especiais e Ermos permanecem no modo normal. Se você voltar ao normal manualmente, a Gigi aguarda dois minutos antes de reativar a economia.

## Retorno do acampamento

Com Mapa e Recuo ativos, a Gigi pode retomar uma caça comum ao iniciar no acampamento. Se não houver rota anterior, começa a procurar uma área até dois terços do nível do herói. Exige vida cheia, poções suficientes e indicação de risco baixo. Respeita o limite de área. Desde a 2.10.0, clicar em Acampamento também inicia a recuperação automática, sem espera de dez minutos. Para interromper a automação use a pausa da Gigi.

## Atualizações no Idle Multi-Viewer

O atualizador consulta o GitHub a cada 30 minutos enquanto o usuário está conectado ao Windows. Cada execução consulta o arquivo Gigi.user.js na main, confere o repositório, a integridade e a sintaxe, e substitui apenas versões anteriores. Quem puder publicar na main poderá alterar o script executado no jogo. O adaptador mantém o armazenamento por perfil. A versão anterior fica em viewer.js.bak. A nova versão é carregada na próxima inicialização do Viewer. A tarefa local Gigi-Viewer-Atualizar pode ser desativada no Agendador de Tarefas do Windows.

## Defesa e recuo

Ao comparar armaduras livres, a Gigi prioriza a linha de frente pelo ganho de tempo até cair. Com Equipar ligado, a Gigi também compara as armaduras vestidas nas duas filas. Usa Trocar quando a frente ganha tempo de sobrevivência, o ganho ponderado é positivo e a retaguarda perde no máximo 10% do tempo até cair. Preserva empates, peças especiais e bloqueios manuais. Confere os dois donos depois da troca. As armas continuam sendo comparadas pelo dano.

Com Recuo ligado, dois recuos automáticos por vida baixa na mesma área em até dez minutos fazem a equipe retornar uma área abaixo. O avanço fica suspenso por 30 minutos. O retorno exige vida, poções e risco dentro do limite. Uma visita manual ao acampamento não conta.

## Mercado RMT · 2.4.4

A vitrine calcula as estimativas em etapas curtas e reaproveita o resultado quando o jogo redesenha um anúncio.

Na vitrine em ouro ou reais, **Forjar similar** estima o custo médio bruto em ouro de obter uma arma comum do mesmo tipo e material com nota, qualidade exibida e grau de Forja iguais ou superiores. Passe o mouse sobre a estimativa para ver a receita, as fontes dos preços e as tentativas médias.

O cálculo considera quebras e novos sorteios de atributos, sem catalisadores, bônus, revenda das sobras ou melhorias posteriores. Os IVs individuais podem mudar. O resultado depende das regras conhecidas do jogo e não garante um preço de venda. Se faltar preço de material, a Gigi indica o mínimo estimado. Em peças sem modelo de probabilidade, mostra apenas o custo por tentativa.

## Acesso rápido

No Início, toque em **Ouro** para mudar a reserva, em **Poções** para ajustar a reposição ou na estimativa de tempo para escolher uma meta de nível. Use **Histórico** para consultar coletas e vendas.

**Equipe** — Em Equipar, veja as peças de cada parceiro. A Gigi consulta a mochila antes de vender ou sacrificar e protege melhorias, empates e peças com leitura incerta. Com Equipar e Forja ligados, tenta fabricar uma peça por vez para espaços vazios sem opção livre, respeitando o foco da Forja, o saldo para poções e a reserva. A picareta também exige a opção Picareta ligada. A qualidade é aleatória. A Gigi usa a previsão de dano da ficha para comparar armas na formação. Armas repetidas podem ficar quando dão mais dano na caça.

## Antes de ativar

As configurações ficam no navegador, por personagem. A 2.3.4 ativa automações em instalações novas e nos perfis com os padrões antigos, incluindo os que só ligaram o mapa. Em perfis personalizados, use **Início → Ativar todas… → Ativar conjunto** se quiser ativar todas. Na tela inicial, use Sim ou Não para ligar e desligar cada função. Toque no nome para ver os seus ajustes. As alterações são salvas por personagem.

A Gigi pode comprar poções, avançar no mapa até risco baixo, equipar itens, coletar loot, vender sobras abaixo de nota 3,5 ao NPC, usar o Altar, minerar, fundir, melhorar a picareta, forjar, refinar, encantar e negociar ferro em ouro. As operações são condicionadas ao estoque, à banca e às proteções do assistente. Não há compras automáticas em reais ou diamantes. A venda, o sacrifício de equipamentos e o consumo de recursos podem ser irreversíveis.

## Ouro e reserva · 2.3.7

Em **Início → Ouro**, o modo automático separa primeiro o custo de reposição de poções de cura. A reserva usa 5 a 20 minutos de renda conforme a faixa de nível e fica limitada a 20% do saldo estimado. Sem renda disponível, o teto é 10%. A reserva pode cair a zero para permitir a cura. Se só houver ouro para parte do lote, a compra respeita o saldo disponível e os limites configurados.

Para usar um valor fixo, desmarque **Ajustar reserva ao meu progresso** e informe quanto guardar, inclusive zero. A reserva manual vale também para poções. Ao atualizar, os padrões antigos de 500 mil e 5 mil de ouro passam ao modo automático. A reserva separada de poções deixa de existir. Se houver valores personalizados, a Gigi usa o maior deles como reserva única.

A conversão em reais é uma estimativa com base nos materiais encontrados nas duas moedas. Confira a tarifa do Pix e a liquidez. Ofertas não garantem vendas. O ciclo de ferro usa apenas ouro do jogo.

Projeto independente. Confira as regras do jogo antes de usar.

## Radar de mercado

No painel inicial, abra **Radar de mercado** para ver as amostras de ouro e Pix e as maiores vendas. O radar consulta a vitrine e o histórico global por categoria durante períodos livres no modo normal. As leituras ficam separadas por personagem. A alternância econômica, a interação manual, os filtros de pesquisa e a segurança da caça podem adiar a coleta.

A tela considera leituras feitas nos últimos 30 minutos. A idade da venda vem do jogo. Os números contam linhas visíveis e podem cobrir apenas parte da loja. A Gigi mantém a última amostra por categoria e moeda e até 360 resumos recentes limitados por tamanho. Janelas sobrepostas não são somadas.

Para sugerir preço bruto, o radar busca concorrentes pelo nome, pela forja e pela nota aproximada da peça na mochila. O histórico não confirma a forja. A referência exige três vendas comparáveis, amostras completas e preço próximo da mediana. Confira os atributos e as taxas antes de decidir. O radar não compra, publica, edita nem cancela anúncios. As demais automações mantêm seus próprios ajustes.

### Vendas globais e progressão na versão 2.7.2

O radar intercala materiais em ouro e Pix com as demais categorias. O painel mostra a mediana ponderada por unidades e a participação do maior comprador. A demanda é recorrente quando há pelo menos três vendas, dois compradores e uma pausa de uma hora ou mais entre grupos de compras. Uma participação de 70% ou mais sinaliza concentração. Uma oferta sem venda confirmada não gera recomendação de preço em reais.

O histórico local de materiais guarda até 1.800 registros por personagem durante até sete dias, com identificadores locais em vez dos nomes dos participantes. A reconciliação usa os horários arredondados pelo jogo. O histórico pode ser parcial ou aproximado. A amostra de ouro destaca 24 horas. A de Pix considera sete dias e desconta 10% antes da tarifa do meio de pagamento. O radar não anuncia.

A seção de altares simula o bônus de mineração pelo material mais barato que completa a barra ou pelo primeiro elegível se faltar estoque, com reserva sugerida de 500 lingotes. Não oferece lingotes nem resgata o bônus. A automação anterior do altar de equipamentos continua com seu ajuste próprio.

A abertura de baús gratuitos vem ligada. Se o Viewer suspender as animações, a Gigi espera a aba voltar a desenhar antes de iniciar a roleta. A Gigi abre os baús conhecidos da mochila e os disponíveis no cofre, guarda o resultado e mostra o último prêmio. Desative a opção no radar se quiser acumular baús. Não compra baús ou chaves. Os equipamentos recebidos seguem as regras de inventário já configuradas.

### Passe diário e progresso na versão 2.7.3

A opção **Resgatar o passe diário** vem ligada por personagem. Ela usa o botão do prêmio diário quando o jogo indica que está disponível e confirma o resultado em uma nova leitura. Funciona com a trilha gratuita e com o Premium já ativo. Não compra o passe nem ativa bônus guardados. Para preservar a sequência, mantenha o jogo aberto e sincronizado todos os dias. A conferência aguarda o modo normal, a saúde da equipe, a reposição e o fim de pausas manuais.

O painel separa caça, parada, pausa manual e intervalos sem medição desde a abertura da Gigi. A atividade divide a caça pela soma da caça e das paradas observadas. O tempo econômico pode coincidir com esses períodos. O consumo de poções é um mínimo observado. As taxas estimadas da área dependem da precisão dos contadores do jogo. O DPS exige fichas de toda a equipe.

Para testar sem uma conta, execute `electron tests/passe.cjs` com Electron 45. O teste intercepta a página em uma sessão isolada e simula o relógio de Brasília.

### Fornalhas e comparação de caças na versão 2.7.5

A Gigi estima o primeiro lote para as fornalhas livres conforme o minério, o estoque em falta e a reserva de carvão. Considera 10 segundos de intervalo entre ordens. Envia uma ordem por vez, confere a fila de novo e não utiliza a opção de enviar todo o estoque. O tempo real depende da reposição de poções, da sincronização e do modo econômico.

Ao mudar de nível, bônus ativos ou equipamento, o radar precisa de outra amostra antes de comparar a caça comum com os Ermos. Uma média de sessão sem confirmação da área não autoriza a entrada. O painel separa capacidade nominal de produção e estoque na fila.

O histórico local de progresso guarda até 120 amostras por personagem por duas horas, uma por minuto observado. O ouro líquido da área usa o custo das poções da mesma janela quando há cobertura suficiente. Custos recentes e médias da sessão são campos separados. Uma ficha incompleta deixa o DPS indisponível. Nenhum histórico das contas vai para o repositório.

Para reproduzir os testes de lote, reserva e Ermos, execute `node tests/progressao.cjs` na raiz do repositório.

### DPS e ouro na versão 2.7.6

O painel lê a linha de dano por segundo em “Equipado agora” de cada integrante. O valor é a estimativa do jogo para o confronto, incluindo a formação. A Gigi restaura a seleção da mochila e não troca equipamento nessa leitura. Se não conseguir ler a equipe completa, ainda pode estimar o DPS pelas comparações de fichas disponíveis.

O histórico separa as projeções do modo econômico da última leitura normal com horário. O saldo por hora da sessão desconta as compras de poções da Gigi confirmadas por aumento de estoque. O cálculo aguarda 90 segundos e um relógio de sessão compatível. Repor um estoque inicial pode reduzir temporariamente esse saldo. A medida por área considera o consumo observado, por isso os valores podem divergir.

O comando `electron tests/medidas.cjs` testa a leitura de DPS, a restauração do personagem, a diferença entre as taxas e a invalidação após mudança de nível ou reinício do contador.

### Eventos na versão 2.7.7

A troca da família do dia e o início, a mudança ou o fim do evento de XP reiniciam a comparação de caça e dos Ermos. O contador regressivo fica fora da comparação. O bônus da família vale a partir do nível 80 contra inimigos daquela família. As taxas exibidas pelo jogo já incluem os efeitos ativos.

### Ermos 1 e reposição na versão 2.7.8

A extensão do Viewer pode testar Ermos 1 em segundo plano com sincronização recente, caça de risco baixo, equipe com pelo menos 90% de vida, cura automática e verba de reposição. O script comum continua exigindo a aba visível. Quando a sessão arredondada impede a comparação, o teste usa avanço direto da barra de XP no mesmo nível e 90 segundos de observação. Sem referência confiável, a Gigi pede o retorno após três minutos. O teste preserva o relógio do jogo.

A reposição pode continuar após a confirmação do estoque mesmo quando o saldo abreviado demora a mudar. O painel do altar soma os pontos das peças exibidas e mostra os ossos encontrados. Essa leitura não seleciona itens.

Na 2.7.9, a troca de poção preserva a janela de consumo. Cada intervalo usa seu preço, com o maior dos dois preços na transição. Uma lacuna de mais de 15 segundos invalida a cobertura. A recuperação de vida exige estabilidade antes da entrada e preserva a medição de XP da mesma área.

### Versão 2.8.0

Com cura adaptativa ligada e margem positiva, a Gigi prepara a equipe para Ermos 1 com o gatilho de cura em 70% e busca recuperar pelo menos 25% por poção. Nos Ermos, a compra começa antes de faltar estoque, respeitando a meta configurada. As proteções de recuo continuam ativas.

Quando só há uma referência de XP direto na origem, a visita pode passar de três minutos se mantiver pelo menos 6% de vantagem em XP/h e o menor ganho estimado em ouro cobrir o consumo. Esse teste tem limite de dez minutos e exige a mesma equipe, nível e bônus. Uma comparação completa continua usando XP e ouro líquido.

Com fornalha e altar habilitados, a Gigi prepara ferro para o próximo patamar de mineração, preservando 500 lingotes e a prioridade de equipamentos urgentes. A oferta de lingotes é simulada. O painel compara o valor do ferro no mercado, mostra o déficit de pontos e estima material para armadura no próximo nível de equipamento. Sugestões de preço exigem vendas recorrentes e uma amostra recente sem indicação de corte. A Gigi não publica anúncios a partir dessas sugestões.

Na 2.8.1, a Gigi usa o valor truncado mostrado pelo jogo como piso de ouro. Uma taxa de 1 mi representa pelo menos um milhão por hora. O diagnóstico local separa falta de saldo para o lote e renda insuficiente para cobrir as poções. O ferro do altar tem prioridade sobre o refino opcional e fica atrás dos equipamentos urgentes.

### Guardar, Pix ou altar na versão 2.8.4

Em Início, abra o comparativo no radar de mercado. Cada perfil salva três pesos independentes de 0 a 100. Os padrões são 20 para guardar, 45 para Pix e 35 para evolução. As notas são pontos de preferência. Não equivalem a porcentagens nem a uma conversão entre ouro, reais e XP.

- Guardar ganha peso com escassez ou evidência de mercado incompleta. A reserva é de 500 lingotes, mais 24 para o material da próxima armadura. Peças protegidas ou não verificadas, dados do altar com dez minutos ou mais e diferenças de menos de três pontos favorecem guardar.
- Pix considera mediana de vendas, concorrência, quantidade vendida, diversidade de compradores, concentração e valor após comissão. A comissão estimada de 10% pode ser substituída pela taxa lida no jogo. A tarifa variável de saque é desconhecida. A vitrine deve ter menos de 30 minutos e cobertura completa. Materiais usam até sete dias de histórico. Equipamentos exigem mesma peça, forja identificada e nota próxima. Um anúncio sozinho não prova demanda.
- Altar considera o próximo bônus que o lote pode completar, sua duração, a fração recente do tempo em caça e a demanda em ouro. A oferta automática de mineração usa somente ferro e aguarda o término do bônus. Uma janela inesperada antes da confirmação gera nova leitura em cinco minutos. Se o resultado de um envio continuar incerto, a Gigi suspende as ofertas para evitar duplicação. Uma peça isolada que não fecha o patamar não autoriza sacrifício.
- O comparativo não publica anúncios. Em Altar há permissões independentes por personagem para equipamentos e lingotes. A execução exige leitura Pix completa e recente e vantagem de pelo menos três pontos sobre as outras opções. Uma oferta de mineração usa apenas o necessário para o próximo bônus. A Gigi confere o estoque e a barra antes de resgatar o bônus dessa oferta. O altar do herói resgata aos 1.000 pontos. Uma confirmação incerta pausa a operação.

### Diamante adaptativo

Em Oficina, Forja, ative Diamante adaptativo por personagem. Para o herói, a Gigi pode testar peças de diamante com pelo menos 35% de chance, mesmo abaixo da regra normal. Uma peça típica até 20% inferior pode gerar uma tentativa de melhoria. A peça equipada continua como referência. A estimativa acumulada supõe tentativas independentes e não garante ganho.

A regra excepcional limita as tentativas por espaço em 24 horas a 2 com demanda Pix recorrente ou mercado incerto, 3 com estoque limitado ou 5 com sobra ou reposição suficiente. O objetivo de chance acumulada é 82%, 78% para defesa em situação frágil ou 90% com proteção de mercado. Reserva 524 lingotes de diamante e respeita poções, orçamento por hora e intervalo entre tentativas. As ofertas de mercado permanecem desligadas.

### Orçamento de diamante 2.8.5

Com a banca automática e Diamante adaptativo ativos, a forja do herói usa o saldo acumulado. A Gigi desconta a reserva da conta e separa para cura o maior valor entre 1 milhão de ouro, quatro reposições e duas vezes a despesa em poções da última hora. O teto é 1% do restante em uma hora e 3% em 24 horas. As forjas recentes também contam no limite da hora. A verba é exclusiva para diamante e não se soma ao orçamento normal. O modo manual preserva a regra anterior.

A compra de poções tem prioridade. Se o saldo ainda não refletir o débito do diamante, a Gigi desconta o custo da peça antes de calcular quanto pode gastar em poções. A segunda prévia precisa continuar elegível, com a mesma receita, custo e materiais. A variação tolerada é de até cinco pontos percentuais na chance de melhoria.

### Limpeza da mochila 2.8.7

Com Vendas ao NPC ligada, a Gigi percorre uma página por ciclo a partir do fim da mochila e marca no máximo 15 peças identificadas individualmente na mesma página. O teto varia entre 5, 10 e 15 conforme a margem de poções e o ritmo de consumo. A seleção é cancelada se o novo limite ficar abaixo do tamanho do lote ou se a leitura ficar demorada. Preserva a partir da nota escolhida (até 3,5), peças especiais, candidatas ao altar, alternativas da equipe e peças com evidência comparável no mercado Pix. A leitura Pix deve estar completa e ter menos de 30 minutos. O monitor não cria anúncios.

Confere a identificação e o valor do lote antes da venda definitiva. Dá prioridade às poções e aguarda a saída dos Ermos. Uma saída parcial ou incerta após 45 segundos pausa as vendas até revisão. O histórico indica as saídas da mochila com o valor previsto.

### Amuletos por personagem na 2.8.9

A limpeza compara as fichas de ataque, chance de crítico e resistência para o herói e cada companheiro. Só libera um amuleto quando cada personagem possui uma opção que não perde em nenhum desses atributos e melhora pelo menos um. As opções precisam ser distintas e permanecem fora do lote. Na escolha entre alternativas melhores, a frente prioriza resistência e a retaguarda prioriza ataque.

O histórico serve para localizar fichas. A Gigi verifica novamente as alternativas no ciclo da venda. Empates, vantagens únicas, leituras incompletas, peças protegidas, possíveis ofertas ao altar e oportunidades no Pix permanecem guardados. Pode haver mais de um amuleto útil por personagem. A venda é exclusiva ao NPC.

### Equipamentos por personagem na 2.9.0

A limpeza compara DPS na posição atual e tempo de sobrevivência. Uma peça inferior para o herói pode sair mesmo com poder alto para o companheiro se a ficha comprovar perda para ele ou houver uma reserva superior distinta. Empates, leituras incompletas e peças da formação continuam protegidos. A Gigi reconfere Pix, altar, seleção, preço e poções antes de aceitar o lote no NPC. O histórico local das últimas 16 verificações inclui os identificadores das peças candidatas e selecionadas.

### Armas inferiores na 2.9.1

O lote do NPC dispensa uma segunda arma na mochila quando a candidata perde em DPS para a equipada de cada personagem na posição atual. A Gigi relê as fichas no ciclo da venda e confere as referências antes da confirmação. Empate, ganho para alguém, posição desconhecida ou comparação incompleta impedem a venda. Continuam valendo os filtros de poder, nota, peças especiais, formação, altar, Pix e estoque de poções.

### Diagnóstico e mineração na 2.9.2

Em Vendas ao NPC, abra “Armas e picaretas” para ver a última análise das peças na mochila. A lista mostra o horário, a referência equipada, a variação por personagem quando disponível e o motivo para guardar ou selecionar a peça. Aprovação para o lote ainda depende da confirmação do NPC.

A Gigi compara o rendimento das picaretas mesmo quando o poder bruto é maior. Só libera uma peça se todos os personagens tiverem perda de rendimento comprovada e suas picaretas equipadas cobrirem pelo menos os mesmos minérios. Guarda empates e leituras incompletas. Nota, raridade, bloqueios, Pix, altar e prioridade das poções continuam valendo.

### Armas por DPS na 2.9.3

A Gigi usa a última análise da mochila para decidir quais fichas reler primeiro. Em cada visita confere até seis armas, alternando as demais nas visitas seguintes. A escolha usa o ganho de DPS mostrado pelo jogo para a posição de cada personagem. A mesma arma só pode ser atribuída a uma pessoa. A troca de uma maça pode reduzir resistência. A prioridade agora é dano, mesmo com ganho abaixo de 15%. A proteção de poções e os bloqueios manuais continuam ativos.

### Recuperação do acampamento na 2.9.4

Quando o combate está parado e há estoque suficiente, a Gigi pode retomar a última rota comum mesmo que o botão de explicação persista ou o aviso não identifique a área. Confere se a equipe está recuperada e exige risco baixo no mapa. Uma compra sem confirmação após 60 segundos volta para conferência mesmo quando a contagem de poções já subiu. Registra a entrada no acampamento e a volta ao combate.

O teste isolado em Electron é executado com `electron tests/acampamento.cjs`. Ele testa a remoção da pausa antiga, falta de poções, vida incompleta, compra pendente e recuo de uma área de risco alto para outra de risco baixo.

### Equipe, mineração e refino na 2.9.5

O painel da equipe indica o total de personagens e as peças de coleção dos parceiros. Para ocupar uma vaga gratuita, abra Herói, escolha Recrutar em Vaga livre e defina nome e visual. A Gigi inclui o parceiro na próxima leitura. Não compra vagas.

Com a opção adaptativa e a picareta automática ligadas, a Gigi avalia a receita de esmeralda a partir de mineração 500. Para preços em milhares, reserva o teto da faixa exibida. Exige pelo menos 50% de chance na prévia, rendimento típico até 10% abaixo do atual e estoque para manter 524 lingotes e 10 tábuas. Faz uma tentativa por vez, no máximo três em 24 horas, até 320 mil de ouro no total e respeitando a reserva de poções. Não usa catalisador. A forja pode quebrar ou resultar em uma peça inferior.

Ao trocar uma picareta já equipada em um parceiro, exige rendimento maior sem perder acesso a minérios. O refino automático +1 do herói mantém a nota, consome 500 lingotes do metal e inclui a peça na ★ Coleção. A estrela protege a peça e não equivale a um ponto de atributo. A análise usa o histórico recente das fichas para evitar que sobras inferiores bloqueiem o refino. Preserva peças especiais, a reserva de lingotes e a prioridade das poções.

## 2.9.6 — Formação adaptativa

Em caçadas comuns e nos Ermos 1, a Gigi compara o dano por posição após 60 segundos com todos a pelo menos 85% de vida, consumo baixo e estoque suficiente. Só considera reduzir a frente para um personagem com fichas completas de dano e resistência e pelo menos 35 segundos de resistência projetada. Esse valor é uma estimativa. Com dados parciais mantém pelo menos dois na frente ao avançar. Aumento de risco ou consumo favorece a defesa. A reposição tem prioridade e o estoque é conferido de novo antes da troca. Nos Ermos o alvo permanece como estava.

Teste local com `node tests/formacao.cjs`.

## 2.9.7 — Formação em segundo plano e prioridade dos Ermos 1

No Viewer sincronizado, a Gigi também verifica a formação em abas ocultas. Após 30 segundos com vida mínima de 78% e baixo consumo, pode deslocar um combatente de longo alcance para trás mantendo dois na frente. Para deixar um só na frente, exige 60 segundos com pelo menos 85% de vida, até duas poções por minuto, fichas completas e resistência projetada de 35 segundos ou mais. Uma compra pendente interrompe a troca.

Nos Ermos 1, a ausência de uma amostra comparável de XP deixa de encerrar a caça se houver margem para cura, saldo líquido recente positivo e automação de poções ativa. Permanecem os recuos por risco, queda de vida, falta de estoque e prejuízo confirmado.

## 2.9.8 — Estabilidade das filas

Uma leitura incompleta não desfaz uma formação ofensiva por si só. Com dois combatentes à distância, a Gigi pode testar uma frente única após um minuto de estabilidade da dupla da frente. Exige fichas completas, vida mínima de 95% no momento da troca, até uma poção por minuto, reserva para cura, ausência de quedas rápidas e pelo menos quatro segundos de resistência projetada para a nova formação. O limite anterior de 35 segundos continua valendo fora desse teste. Em caso de risco a equipe pode voltar a dividir os ataques.

## 2.9.9 — Consumo observado

Se a estimativa arredondada ficar em uma poção por minuto, a formação verifica também se o estoque permaneceu igual por pelo menos um minuto. Só dispensa a margem adicional de cinco poções quando esse período foi estável, com dez poções acima do limite de recuo e o mínimo de reposição preservado. O orçamento e a regra de compra permanecem iguais.
