# CicloLeve: ASO (ser encontrada na busca da Play Store)

Proposta de ajuste dos textos da ficha para quem procura um app de ciclo no Brasil.
Nada aqui foi aplicado ainda: os textos em vigor estão em `ficha.md`.

A busca da Play Store pesa os campos nesta ordem: **título** (até 30 caracteres,
o de maior peso), **descrição curta** (até 80, indexada e exibida no resultado da
busca) e **descrição completa** (até 4.000, indexada, mas repetir palavra‑chave
demais conta como spam na política do Google).

---

## 1. Título: a mudança de maior impacto

**Hoje:** `CicloLeve: Diário Menstrual` (27)

O problema é "Diário": quase ninguém busca por isso. No Brasil o termo da
categoria é **"calendário menstrual"** — é o que Flo, Life e os outros grandes
usam no próprio nome, porque é o que as pessoas digitam.

**Proposta:** `CicloLeve Calendário Menstrual` (30, no limite exato)

| Alternativa | Caracteres |
|---|---|
| `CicloLeve Calendário Menstrual` ← recomendado | 30 |
| `CicloLeve: Calendário do Ciclo` | 30 |
| `CicloLeve Ciclo e Menstruação` | 29 |

A marca continua na frente; o que muda é o termo que vem depois, que passa a ser
o que as pessoas procuram.

## 2. Descrição curta

**Hoje:** `Acompanhe seu ciclo e período fértil e receba dicas para o que você sente hoje.` (79)

Está boa de leitura, mas gasta 80 caracteres sem as palavras mais buscadas:
"menstruação" e "ovulação" não aparecem.

**Proposta:** `Calendário menstrual: previsão da menstruação, período fértil e dica do dia.` (76)

| Alternativa | Caracteres |
|---|---|
| `Calendário menstrual: previsão da menstruação, período fértil e dica do dia.` ← recomendado | 76 |
| `Previsão da menstruação, período fértil, ovulação e dicas para a TPM e o dia.` | 77 |
| `Calendário menstrual com período fértil, ovulação e dicas para o seu dia.` | 73 |

## 3. Descrição completa

O texto atual é bom e não precisa ser reescrito: tem linguagem natural, os
títulos em caixa alta ajudam a leitura e já cobre ciclo menstrual, período
fértil, ovulação, TPM, cólica, inchaço e sono.

Dois ajustes pequenos, sem mexer no resto:

- Usar **"calendário"** nas duas primeiras linhas (hoje a palavra só aparece lá
  embaixo, no bloco PREVISÃO DO CICLO). As primeiras linhas são as que aparecem
  antes do "Leia mais".
- Incluir uma vez, com naturalidade, **"menstruação atrasada"** — é busca comum
  e o app responde isso bem (a janela da próxima menstruação).

Não repita as palavras-chave além disso: excesso é penalizado como spam.

### Sobre "tabelinha"

É um termo muito buscado no Brasil, **mas melhor não usar**. "Tabelinha" é
entendida como método contraceptivo, e a ficha diz — corretamente — que o app
não é método contraceptivo. Além disso, o app é declarado na Play Console só
como "monitoramento do período menstrual". Usar o termo cria uma promessa que o
app não faz e que contradiz o próprio aviso: risco desnecessário na revisão.

## 4. Capturas de tela

As **duas primeiras** são as únicas que a maioria vê sem rolar a página, e hoje
são prints puros, sem texto. Quem está decidindo entre cinco apps parecidos lê o
texto antes de interpretar a tela.

Sugestão de frase curta em cima de cada imagem (fonte grande, 3 a 6 palavras):

| Print | Imagem atual | Frase sugerida |
|---|---|---|
| 01 | dias férteis | Seus dias férteis em destaque |
| 02 | calendário | Saiba quando vem a próxima |
| 03 | registro | Menos de um minuto por dia |
| 04 | dicas do dia | O que fazer e evitar hoje |
| 05 | insights | Entenda os seus padrões |

Vale também considerar trocar a ordem e começar pelo **calendário**: é a tela que
a pessoa espera ver num "calendário menstrual" e confirma na hora que o app é o
que ela procura.

## 5. Outros sinais que a Play Store usa

Além dos textos, o ranking leva em conta:

- **Nota e número de avaliações** → o pedido de avaliação in-app já está no
  código, falta a build nativa para ativar
- **Instalações e, principalmente, retenção** → é o que as mudanças de ativação
  (primeiro registro) atacam
- **Desinstalações** → contam contra; outro motivo para o app provar valor no
  primeiro dia

Por isso ASO e retenção não são frentes separadas: o funil do painel alimenta o
ranking da loja.

---

## Checklist

Aplicado em `ficha.md` (falta copiar para a Play Console):

- [x] Título para `CicloLeve Calendário Menstrual` (30/30)
- [x] Descrição curta (76/80)
- [x] Primeira linha da descrição completa com "calendário"
- [x] "menstruação atrasada" uma vez na descrição completa (bloco PREVISÃO DO CICLO)

Ainda aberto:

- [ ] Colocar texto nas capturas de tela (pelo menos nas duas primeiras)
- [ ] Avaliar começar as capturas pelo calendário
- [ ] Colar os textos novos na Play Console
