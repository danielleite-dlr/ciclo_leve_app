# CicloLeve: respostas para o acesso à produção (Play Console)

Rascunho das respostas do questionário que o Google faz ao solicitar o acesso de
produção (Painel > Solicitar acesso à produção). Copiar, ajustar os pontos
marcados com `[AJUSTAR]` e colar no Console.

Elegível a partir de **17/12/2026** (12 testadoras contínuas desde 03/12).
Antes de solicitar: não deixar ninguém sair do teste nem desinstalar — se cair
abaixo de 12, a contagem de 14 dias reinicia.

---

## Sobre o teste fechado

### Como você recrutou as pessoas para o teste fechado?

```
Criei uma página pública de inscrição (https://appcicloleve.atimoscrm.com.br/testadoras)
explicando o teste, os requisitos (Android) e o compromisso de 14 dias. Divulguei a
página para mulheres do meu círculo pessoal e profissional por WhatsApp e redes
sociais [AJUSTAR: citar os canais reais], pedindo que repassassem para amigas com
Android. As interessadas deixaram e-mail e WhatsApp no formulário, receberam o
convite do teste fechado por e-mail e orientação individual por WhatsApp para
entrar no programa e instalar o app. Todas são usuárias reais do público-alvo:
mulheres adultas que menstruam e querem acompanhar o ciclo.
```

### Com que facilidade você conseguiu as testadoras? / Como foi o engajamento?

```
O recrutamento levou poucos dias porque o app resolve uma necessidade real do
público convidado. O engajamento é diário por natureza: o centro do app é o
registro de como a usuária está hoje (inchaço, fome, humor e sono) e o registro
da menstruação. Acompanho o uso pelo Google Analytics para Firebase e por um
painel interno (cadastros, registros diários, telas acessadas), além de alertas
de atividade. As 12 testadoras seguem ativas e sem interrupção desde o início
do teste.
```

### Que feedback você recebeu e como coletou?

```
Coletei feedback por WhatsApp diretamente com as testadoras, em conversas
individuais, além de observar o uso no Analytics e os relatórios do Crashlytics.
Os principais pedidos e problemas apontados foram:
- recuperação de senha dentro do app;
- textos cortados em alguns aparelhos Android;
- mensagens de erro confusas quando o celular ficava sem internet;
- opções de DIU hormonal e DIU de cobre no cadastro;
- possibilidade de editar uma menstruação registrada (início e fim);
- campo para outros sintomas e anotações do dia;
- lembrete diário chegando mesmo quando o registro do dia já tinha sido feito;
- conteúdo de fertilidade inadequado para quem usa método contraceptivo.
```

### Que mudanças você fez com base no feedback?

```
Todos os pontos acima foram implementados e entregues ainda durante o teste
fechado, em atualizações sucessivas:
- recuperação de senha por código enviado por e-mail;
- fonte embutida no app para não cortar texto em nenhum aparelho;
- tela de "sem conexão" e mensagens de erro claras;
- opções de DIU hormonal e de cobre no onboarding;
- edição do início e fim de uma menstruação registrada;
- registro de outros sintomas e aviso de que o app não substitui o médico;
- lembrete diário não é enviado se o registro do dia já foi feito;
- conteúdo do dia adaptado para quem usa método contraceptivo (sem janela
  fértil/ovulação quando não se aplica);
- correções no calendário e melhorias de abertura do app.
O ciclo de feedback → correção → nova versão foi validado várias vezes durante
o teste.
```

## Sobre o app

### Quem são os usuários do seu app? (público-alvo)

```
Mulheres adultas (18+) no Brasil que querem acompanhar o ciclo menstrual e o
período fértil: tanto quem quer engravidar quanto quem quer evitar a gravidez ou
apenas entender melhor o próprio corpo (TPM, inchaço, humor, sono). O app é em
português e pensado para uso diário rápido (menos de um minuto por dia).
```

### Como o app oferece valor a esses usuários?

```
O CicloLeve junta a previsão do ciclo (próxima menstruação, fase atual e período
fértil) com um registro diário de quatro perguntas (inchaço, fome, humor e sono)
e transforma isso em orientação prática para o dia: o que fazer e o que evitar
hoje, de acordo com a fase e com o que a usuária sente. Também oferece histórico
de ciclos, padrões de sintomas por fase, artigos curtos por fase e um relatório
em PDF para levar à consulta médica. As previsões melhoram conforme a usuária
registra, inclusive em ciclos irregulares.
```

### Instalações esperadas no primeiro ano

```
[AJUSTAR se quiser] Entre 5.000 e 20.000 instalações no primeiro ano, com
crescimento orgânico (busca na Play Store e indicação entre amigas) e divulgação
em redes sociais no Brasil.
```

## Sobre a prontidão para produção

### Como você decidiu que o app está pronto para a produção?

```
Defini critérios objetivos antes de abrir o teste e todos foram atingidos:
- 14 dias de teste fechado com 12 testadoras reais usando o app diariamente;
- todos os problemas e pedidos relevantes do teste corrigidos e validados
  pelas próprias testadoras em novas versões;
- Crashlytics sem falhas recorrentes nas versões finais do teste;
- fluxo completo validado: cadastro, recuperação de senha, registro diário,
  previsão do ciclo, assinatura pelo Google Play (RevenueCat) e exclusão de
  conta pelo próprio app;
- política de privacidade, termos de uso, exclusão de conta por URL e
  formulário de segurança dos dados preenchidos e consistentes entre si;
- app declarado corretamente como monitoramento de ciclo menstrual (Saúde e
  fitness), com aviso claro de que não é dispositivo médico nem método
  contraceptivo.
```

---

## Checklist antes de clicar em "Solicitar acesso à produção"

- [ ] Dia 14 completado (**17/12/2026**) com as 12 testadoras ainda no programa
- [ ] Nenhum crash recorrente aberto no Crashlytics na versão atual
- [ ] Data Safety preenchido conforme `ficha.md` (seção Segurança dos dados)
- [ ] Declaração de app de saúde: somente "Monitoramento do período menstrual"
- [ ] Conta de demonstração para a revisão do Google criada e testada
      (e-mail + senha válidos, conta com dados de exemplo preenchidos)
- [ ] Classificação de conteúdo (IARC) respondida
- [ ] URL de exclusão de conta no ar e funcionando
- [ ] Ficha da loja completa (ícone, destaque, 5 prints, descrições)
- [ ] Respostas acima revisadas, `[AJUSTAR]` resolvidos e coladas no Console
