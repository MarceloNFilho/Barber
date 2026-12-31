# Lozzato BarberShop — Design system

O visual aprovado: escuro, premium, direto e com cara de barbearia. Os valores vivem em `app/globals.css` e `tailwind.config.ts`; mudou lá, mude aqui.

## 1. Princípios

1. **Útil antes de bonito.** A primeira tela mostra o próximo horário e o caminho para reservar. O site não é uma landing page.
2. **Bronze é decisão.** Só aparece no que o cliente escolheu, na ação principal, no próximo horário e na marca.
3. **A foto faz o clima.** Grande, sem caixa em volta, dissolvendo no fundo.
4. **Profundidade por tom**, não por sombra.
5. **Movimento só quando explica** uma mudança.
6. **Nada inventado:** sem avaliação, número ou recurso que não existe.

## 2. Cor

Use sempre pelo nome (`bg-primary`), nunca pelo código no componente.

| Token                | Cor       | Uso                                    |
| -------------------- | --------- | -------------------------------------- |
| `background`         | `#0d0b0a` | Fundo da página                        |
| `card`               | `#151311` | Cartão e janela                        |
| `popover`            | `#191715` | Lista que abre sobre a página          |
| `secondary`          | `#211f1c` | Bloco de apoio, trilho das abas        |
| `accent`             | `#2c2926` | Horário e item apontado                |
| `foreground`         | `#eee9e3` | Texto principal                        |
| `muted-foreground`   | `#a9a298` | Texto de apoio                         |
| `primary`            | `#c49c6e` | Bronze                                 |
| `primary-hover`      | `#d7b588` | Bronze apontado e anel de foco         |
| `primary-foreground` | `#17120c` | Texto sobre bronze                     |
| `border`             | `#292623` | Separa conteúdo                        |
| `input`              | `#6b635b` | Contorna controles                     |
| `success`            | `#97b48e` | Confirmação                            |
| `warning`            | `#d8aa5a` | Atenção                                |
| `destructive`        | `#e0887b` | Texto de erro e de cancelar            |
| `destructive-strong` | `#9f4538` | Botão da confirmação final de cancelar |

**Contraste calculado:** texto sobre o fundo 16,2; apoio sobre o fundo 7,7 e sobre `secondary` 6,5; bronze sobre o fundo 7,8; texto sobre bronze 7,4; erro sobre cartão 7,0; contorno de controle 3,3. Mínimos: 4,5 para texto e 3 para controles.

A cor nunca informa sozinha: há sempre uma palavra ou forma junto.

## 3. Letra

| Família             | Onde                                   |
| ------------------- | -------------------------------------- |
| Archivo             | Todo o texto; mais larga nos títulos   |
| Michroma            | Só "LOZZATO"                           |
| Bodoni Moda itálica | Só "BarberShop" e as horas em destaque |

| Classe         | Celular / computador | Uso                        |
| -------------- | -------------------- | -------------------------- |
| `type-banner`  | 36 / 56 px           | Saudação da página inicial |
| `type-title`   | 28 / 40 px           | Título de página           |
| `type-section` | 20 / 24 px           | Título de seção            |
| `type-item`    | 17 px                | Nome em lista e cartão     |
| `type-numeral` | conforme o lugar     | Números de apoio           |
| `type-hour`    | conforme o lugar     | Hora em destaque           |

- Horas e preços com números alinhados (`tabular-nums`).
- Horários em botões usam Archivo; a Bodoni é só para a hora em destaque.
- Texto corrido com até 44 caracteres por linha nos avisos.

## 4. Marca

**LOZZATO** em Michroma, espaçado, e **BarberShop** em Bodoni itálica bronze, na mesma linha. Componente `Logo`; não redesenhar com outra letra, não empilhar e não acrescentar símbolo.

## 5. Forma e espaço

- Cantos de **2 px** em tudo (`--radius`), inclusive botões, campos, abas e avatar.
- Largura máxima de 1280 px, com margem de 20 px no celular e 32 px a partir de 768 px (`page`).
- Espaços em múltiplos de 4 px.
- Alvo de toque de pelo menos **44 px**; ação principal com 52.
- Sem sombra em cartão. Linha fina separa itens de lista.

## 6. Fotos

- `photo`: um pouco menos saturada e mais escura, para fotos de origens diferentes parecerem da mesma luz.
- As fotos atuais das barbearias têm 390 × 250 px: não usar em tamanho grande.
- O banner ocupa a largura da tela, por trás do cabeçalho, e some à esquerda e embaixo, onde ficam o texto e a página.

## 7. Movimento

| O quê              | Como                                      |
| ------------------ | ----------------------------------------- |
| Aba escolhida      | O bronze desliza até a nova aba em 500 ms |
| Botão              | Encolhe para 98% ao apertar, em 150 ms    |
| Cartão apontado    | Foto e borda clareiam; nada se desloca    |
| Pente de horários  | Dentes crescem em onda perto do ponteiro  |
| Reserva confirmada | O bilhete se separa uma vez               |

Com movimento reduzido no aparelho, tudo troca sem animação.

## 8. Componentes

| Componente       | Uso                                                                            |
| ---------------- | ------------------------------------------------------------------------------ |
| `Button`         | `default` é a ação principal, uma por área; `outline` e `ghost` para as outras |
| `Input`, `Form`  | Campo com contorno; erro embaixo, em texto                                     |
| `Tabs`           | Filtro por serviço                                                             |
| `TimeComb`       | Pente de horários: dente claro é horário livre                                 |
| `BarbershopCard` | Foto, nome, endereço, preço e os 3 próximos horários clicáveis                 |
| `BookingTicket`  | Bilhete bronze do horário marcado, com corte diagonal; um por tela             |
| `TicketNotice`   | O mesmo bilhete em grafite: vazio, não encontrado e erro                       |
| `Sheet`          | Janela lateral de reserva e de detalhes                                        |
| `AlertDialog`    | Só para o que não pode ser desfeito                                            |
| `Skeleton`       | Carregando, com a forma do conteúdo final                                      |
| Aviso (`sonner`) | Resultado de uma ação, em uma frase                                            |

### Cabeçalho

Marca, "Barbearias" e "Agendamentos" à esquerda; busca e conta à direita. Linha bronze na página atual. Na página inicial fica transparente sobre a foto e ganha fundo ao rolar. No celular, marca e menu.

## 9. Texto da interface

- Português simples, frase curta, sem ponto de exclamação.
- Botão com o verbo do que acontece: "Confirmar reserva", "Ver detalhes".
- Erro diz o que fazer: "Esse horário acabou de ser reservado. Escolha outro."
- Dia próximo por nome: "hoje", "amanhã". Hora em `HH:MM`.

## 10. Já recusado

Não trazer de volta sem o dono pedir:

- Corte diagonal ou zoom na foto ao passar o mouse.
- Cantos muito arredondados e botões em cápsula.
- Foto recortada em caixa ao lado de outra caixa.
- Banner vazio, só com título e busca.
- Página inicial no formato de landing page.
- Marca empilhada ou "BarberShop" sem personalidade.
- Cara de modelo pronto: cartões iguais com ícone, brilhos, degradês chamativos.
- Conceito criativo que atrapalha reservar.

## 11. Conferência de uma tela

- [ ] Dá para saber o que fazer em 2 segundos
- [ ] Uma ação principal em bronze por área
- [ ] 320, 390, 768 e 1440 px sem corte nem rolagem lateral
- [ ] Teclado: ordem, foco visível e volta do foco
- [ ] Carregando, vazio, erro e texto longo
- [ ] Movimento reduzido
