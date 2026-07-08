# Condições Gerais de Utilização — GlowRate

**Última atualização: 7 de julho de 2026**
**Versão: 1.4 — Pagamento web migrado para Stripe Managed Payments (Stripe = Merchant of Record, vendas «Sold through Link»)**

---

## 1. Identidade do editor (Decreto-Lei n.º 7/2004, art. 4)

Em conformidade com o **Decreto-Lei n.º 7/2004** (comércio eletrónico em Portugal), o editor do Serviço é:

- **Operador do Serviço**: Antoni D'Acampora (pessoa singular)
- **Estabelecimento**: Portugal
- **Email de contacto**: `support@glowrate.io`
- **Email de privacidade**: `privacy@glowrate.io`

---

## 2. Objeto

As presentes Condições Gerais de Utilização (doravante «**CGU**») regulam o acesso e a utilização do serviço **GlowRate** (doravante «**o Serviço**»), editado por Antoni D'Acampora. O Serviço permite a melhoria estética de fotografias por inteligência artificial.

A utilização do Serviço implica a aceitação plena e integral das presentes CGU e da [Política de Privacidade](./PRIVACY_POLICY.pt.md).

---

## 3. Acesso ao Serviço

### 3.1 Condições de idade
O Serviço é reservado a pessoas com pelo menos **16 anos** (RGPD Art. 8.º + Lei 58/2019 Art. 16.º). Qualquer utilizador mais novo deve obter o acordo explícito dos seus representantes legais.

### 3.2 Criação de conta
A criação de uma conta requer um endereço de email válido e uma palavra-passe com pelo menos 8 caracteres. O utilizador garante a exatidão das informações fornecidas e compromete-se a manter a confidencialidade da sua palavra-passe.

### 3.3 Nível gratuito e abuso
A GlowRate oferece um número limitado de créditos gratuitos no registo. Qualquer abuso comprovado (contas múltiplas, contorno do fingerprint, scripts automatizados) acarreta a suspensão imediata da conta sem reembolso.

---

## 4. Sistema de créditos

### 4.1 Natureza jurídica
Os créditos da GlowRate são **unidades de serviço pré-pagas**, não monetárias, não reembolsáveis exceto nos casos legais (cf. artigo 7.º).

### 4.2 Aquisição de créditos
Os créditos podem ser obtidos:
- **Gratuitamente**: 12 créditos de arranque no registo (atribuição única)
- **Por cartões de oferta (gift cards)**: códigos válidos até à data de expiração indicada
- **Por códigos promocionais**: desconto em compras de créditos
- **Através da Stripe** (pagamento web seguro — Stripe Managed Payments): subscrições e compras de créditos boost

Nas compras web, a Stripe atua como **Merchant of Record**: as compras aparecem como «Sold through Link» no recibo e no extrato bancário (LINK.COM*). A Stripe cobra o pagamento, emite o recibo e a fatura, calcula, cobra e entrega o IVA aplicável, e processa os reembolsos e chargebacks relacionados com o pagamento. A GlowRate continua a ser o fornecedor do Serviço e o seu interlocutor para a respetiva execução. Pode gerir as suas encomendas, subscrições e métodos de pagamento através do portal de cliente do Serviço ou via link.com.

### 4.3 Consumo
Cada operação consome um número de créditos apresentado antes da validação. As operações confirmadas são **definitivas** ressalvados os casos de reembolso automático indicados a seguir.

### 4.4 Política de restauração de créditos e reembolso
Os créditos são consumidos quando um pedido de geração é processado com sucesso.

**Restauração automática de créditos** (apenas falhas técnicas):
| Caso | Limite | Referência técnica |
|------|--------|-------------------|
| Geração inicial sem qualquer variante utilizável entregue (falha técnica) | Até 20 créditos | `refund_credits_sse_failure` |
| Refinamento pago sem resultado entregue | Montante exatamente debitado, até 80 créditos | `refund_credits_refinement` |
| Auto-Pilot: poupanças desencadeadas pelo sistema | Até 15 créditos | `refund_credits_autopilot` |

Os resultados gerados por IA são produzidos por IA e podem variar. A insatisfação relacionada com o estilo, a qualidade, a semelhança ou o resultado subjetivo **não** constitui um caso de restauração automática de créditos ou de reembolso.

As operações que não consomem créditos, bem como as contas de teste ou de administração, não dão lugar a qualquer restauração automática de créditos.

Os reembolsos em dinheiro, os reembolsos de subscrição e os litígios de faturação excecionais são analisados caso a caso. Contacte support@glowrate.io para abrir um pedido.

### 4.5 Validade dos créditos
Os créditos dividem-se em três categorias distintas com regras de validade próprias de cada uma:

- **Créditos de arranque**: os 12 créditos concedidos às novas contas gratuitas no registo são uma atribuição única. Não se renovam automaticamente de forma semanal ou mensal.
- **Créditos de subscrição**: os créditos incluídos numa subscrição ativa estão vinculados ao direito da subscrição. Podem ser reiniciados, expirar ou ficar indisponíveis quando a subscrição termina, é cancelada ou expira.
- **Créditos boost**: os créditos comprados separadamente (pacotes boost) são distintos dos créditos de arranque e de subscrição. Podem permanecer disponíveis após o fim de uma subscrição, sujeitos às condições apresentadas no momento da compra e aos limites técnicos indicados na aplicação.

Os correspondentes registos de transações financeiras são conservados **10 anos** (obrigação contabilística portuguesa — Código IRC) — ver [Política de Privacidade](./PRIVACY_POLICY.pt.md) artigo 5.º.

### 4.6 Cancelamento de subscrição e reembolsos

As subscrições podem ser canceladas através do fluxo de cancelamento disponibilizado no Serviço ou pelo prestador de pagamento (checkout / portal do cliente). O cancelamento põe termo às renovações futuras, mas não dá automaticamente lugar ao reembolso do período de faturação já iniciado, salvo se a lei aplicável o exigir ou se tal for expressamente indicado no momento do pagamento.

Quando tecnicamente suportado, as vantagens da subscrição permanecem disponíveis até ao final do período de faturação pago após o cancelamento, salvo suspensão da conta por violação das presentes condições. Os créditos de subscrição estão ligados ao direito da subscrição ativa e podem ser repostos a zero, expirar ou ficar indisponíveis quando a subscrição termina, é cancelada, expira, é reembolsada ou é encerrada (cf. artigo 4.5).

O tempo de subscrição não utilizado, os créditos de subscrição não utilizados, a não utilização do Serviço ou a insatisfação com os resultados gerados por IA não conferem automaticamente direito a um reembolso em dinheiro proporcional.

As cobranças duplicadas, cobranças incorretas, pagamentos falhados capturados indevidamente ou outros erros de faturação podem ser corrigidos ou reembolsados após análise do suporte. Os pedidos excecionais de reembolso de subscrição — incluindo a indisponibilidade prolongada do Serviço que afete materialmente uma subscrição paga (cf. artigo 9.º) — são analisados caso a caso.

Se uma conta for suspensa ou encerrada por violação das presentes condições, conteúdo proibido, abuso, fraude, abuso de chargebacks ou contorno dos limites técnicos, nenhum reembolso é devido, salvo disposição legal imperativa em contrário.

Os reembolsos, quando aprovados, são processados através do método de pagamento original / do prestador de pagamento, quando tecnicamente possível.

Nada no presente artigo limita os direitos imperativos do consumidor, incluindo os direitos de livre resolução descritos no artigo 7.º.

---

## 5. Propriedade intelectual

### 5.1 Fotos originais
O utilizador **conserva a totalidade dos direitos** sobre as fotos que carrega. Ao carregar, declara possuir todos os direitos necessários (autor, pessoas fotografadas, marcas visíveis).

### 5.2 Fotos melhoradas
**As imagens geradas pelo Serviço pertencem integralmente ao utilizador.** A GlowRate concede ao utilizador uma licença mundial, perpétua, transmissível e exclusiva sobre o resultado do retoque para qualquer uso pessoal ou comercial.

### 5.3 Reutilização pela GlowRate
A GlowRate **nunca reutiliza** as fotos para treinar os seus modelos. Nenhuma foto é tornada pública a menos que o utilizador submeta expressamente o seu conteúdo à fila de moderação comunitária (`moderation_queue`).

### 5.4 Marca GlowRate
O nome «GlowRate», o logótipo, a identidade visual e os elementos gráficos associados permanecem propriedade exclusiva do editor. Qualquer reprodução não autorizada é proibida.

---

## 6. Compromissos do utilizador

O utilizador compromete-se a não:
- Carregar conteúdo ilícito, difamatório, pornográfico, pedopornográfico ou que viole direitos de terceiros
- Utilizar o Serviço para criar deepfakes prejudiciais ou para enganar sobre a identidade de terceiros (cf. artigo 12.º)
- Tentar contornar os limites técnicos do Serviço (rate limits, fingerprint, RLS)
- Revender ou redistribuir créditos ou funcionalidades do Serviço
- Realizar engenharia inversa ou extração massiva de dados

Qualquer infração acarreta a **suspensão imediata** sem pré-aviso.

---

## 7. Direito de livre resolução (consumidores UE — Decreto-Lei n.º 24/2014)

### 7.1 Princípio (Direito de Livre Resolução)
Em conformidade com o **artigo 10.º do Decreto-Lei n.º 24/2014, de 14 de fevereiro** (transposição portuguesa da Diretiva 2011/83/UE), o consumidor dispõe de um **prazo de 14 dias consecutivos** para exercer o seu direito de livre resolução a contar da data de celebração do contrato (compra de créditos, packs boost ou subscrição de um plano elegível), sem necessidade de motivar a sua decisão.

### 7.2 Exceção (artigo 17.º do DL 24/2014)
Todavia, este direito **não se aplica, ou pode ser reduzido proporcionalmente**, na medida em que créditos, créditos boost, vantagens de subscrição ou serviços digitais já tenham sido **fornecidos, utilizados ou consumidos** durante o prazo de livre resolução, quando o utilizador tenha dado o seu **acordo expresso prévio** em suporte duradouro à execução imediata do Serviço e reconhecido que perderia o seu direito de livre resolução na medida da prestação efetivamente fornecida.

Na compra, será apresentada uma caixa de verificação separada:
> ☐ Solicito a execução imediata do Serviço e reconheço que perco o meu direito de livre resolução pelos créditos efetivamente consumidos (artigo 17.º DL 24/2014).

### 7.3 Exercício
Para exercer o seu direito, o consumidor pode enviar um email para `support@glowrate.io` ou utilizar o formulário dedicado em `Definições > Ajuda`. O reembolso ocorre no prazo de 14 dias após a receção do pedido, pelo meio de pagamento inicialmente utilizado (artigo 12.º DL 24/2014).

---

## 8. Responsabilidade — IA & Alucinações

### 8.1 Natureza não determinística
A GlowRate baseia-se em modelos de inteligência artificial generativa (Google Gemini, modelos via Replicate). Estes modelos produzem resultados **não determinísticos**: a mesma imagem de origem pode gerar resultados diferentes em cada execução.

### 8.2 Limites da IA
Apesar dos nossos esforços (Quantum Scoring, Biometric Locks, Identity Pass), a IA pode:
- Produzir artefactos visuais inesperados («alucinações»)
- Não compreender certas instruções complexas
- Falhar em fotos muito degradadas (ruído, desfoque extremo, sobrexposição)
- Modificar marginalmente a fidelidade de identidade (categoria «stylistic tolerance» no modo Creative)

### 8.3 Exoneração
A GlowRate **não pode ser responsabilizada** por um resultado de IA considerado insatisfatório. Os reembolsos automáticos (cf. artigo 4.4) cobrem casos de **falha técnica** (avaria, erro de API). A mera insatisfação estética não abre direito a reembolso, salvo apreciação discricionária do nosso suporte.

### 8.4 Responsabilidade do utilizador
O utilizador permanece **o único responsável** por:
- O uso que faz das imagens geradas
- O respeito pelos direitos de terceiros (modelos, marcas visíveis, etc.)
- A conformidade do conteúdo com a legislação aplicável (nomeadamente em matéria de deepfakes)

---

## 9. Disponibilidade do Serviço

A GlowRate esforça-se por garantir uma disponibilidade 24/7, mas não garante a ausência total de interrupções (manutenção, falha de terceiros Gemini/Replicate, ataque DDoS). Em caso de indisponibilidade prolongada (> 24h), os créditos consumidos durante esse período são reembolsados a pedido.

---

## 10. Dados pessoais

O tratamento de dados pessoais é regido pela [Política de Privacidade](./PRIVACY_POLICY.pt.md), ela própria em conformidade com o **RGPD** e a **Lei n.º 58/2019**. Em particular:
- O utilizador pode **eliminar a sua conta a qualquer momento** em `Perfil > Eliminar a minha conta` (efeito imediato sobre a conta, o perfil, as fotos Storage — incluindo as imagens associadas ao histórico, na medida do tecnicamente possível — e os marcadores biométricos).
- Para as contas gratuitas ou inativas, o histórico de retoques pode ser eliminado automaticamente após **180 dias de inatividade**, e as sessões sem resultado selecionado após **30 dias** — ver a [Política de Privacidade](./PRIVACY_POLICY.pt.md) artigo 5.
- Os **registos de transações financeiras** são **anonimizados** (ligação ao identificador de utilizador removida) e conservados 10 anos para respeitar a obrigação contabilística portuguesa (Código IRC).
- O tratamento de marcadores biométricos («Character Lock») é **estritamente opt-in** e revogável a qualquer momento.

---

## 11. Modificações das CGU

A GlowRate reserva-se o direito de modificar as presentes CGU. Qualquer modificação substancial é notificada por email com um pré-aviso de **30 dias**. O utilizador dispõe então do direito de rescindir a sua conta sem custos se recusar as novas condições.

---

## 12. Conteúdo IA & deepfakes (Art. 50.º Regulamento IA 2024)

Em conformidade com o Regulamento (UE) 2024/1689 («Regulamento IA»):
- As imagens geradas pela GlowRate constituem **conteúdo gerado por inteligência artificial**
- Quando o modelo de origem aplica uma marcação (watermark, SynthID Google), a GlowRate preserva essa marcação
- O utilizador compromete-se a não utilizar o Serviço para criar imagens enganosas que representem pessoas reais sem o seu consentimento

---

## 12.1 Política de moderação de conteúdo

### Conteúdos estritamente proibidos

A GlowRate proíbe categoricamente:

**Menores (pessoas com menos de 18 anos)**
- Carregar ou gerar imagens de menores com fins de melhoria estética ou modificação
- Utilizar o Serviço para processar qualquer conteúdo que envolva uma pessoa cuja idade estimada seja inferior a 18 anos
- Em caso de deteção de um rosto de menor, a geração é automaticamente recusada
- Esta verificação baseia-se numa análise automatizada da imagem antes do processamento (estimativa de uma faixa etária aparente — sem identificação biométrica, sem identificação única da pessoa); quando uma imagem é bloqueada antes do processamento no fluxo normal, nenhum crédito é debitado

**Personalidades públicas e celebridades**
- Criar imagens não consentidas de personalidades públicas, políticos, artistas ou celebridades
- Gerar deepfakes com fins de usurpação de identidade, difamação ou manipulação política
- Utilizar imagens de terceiros sem o seu consentimento explícito

**Conteúdo íntimo não consentido (NCII)**
- Criar imagens íntimas ou sexualizadas não consentidas de pessoas reais
- Modificar fotos para representar pessoas em situações sexuais sem o seu consentimento

### Denúncia

Para denunciar conteúdo inadequado:
- **In-app**: botão 🚩 disponível nos resultados de geração
- **Email**: `support@glowrate.io` — prazo de tratamento: 48 horas úteis
- **Urgência** (CSAM): denúncia imediata às autoridades competentes (rede internacional INHOPE)

A GlowRate reserva-se o direito de suspender imediatamente qualquer conta em infração, sem pré-aviso nem reembolso.

---

## 13. Lei aplicável e jurisdição

As presentes CGU são regidas pelo **direito português** (Direito português). Qualquer litígio é submetido ao **Tribunal Judicial da Comarca de Lisboa** (Portugal), sem prejuízo das disposições imperativas aplicáveis aos consumidores (que podem recorrer às jurisdições do seu domicílio, em conformidade com o Regulamento Bruxelas I bis 1215/2012).

### 13.1 Mediação e arbitragem de consumo
Antes de qualquer contencioso, as partes comprometem-se a procurar uma solução amigável. O consumidor pode também recorrer a um mecanismo alternativo de resolução de litígios (artigo 18.º DL 24/2014 + Lei n.º 144/2015):

- **CIAB** — Centro de Informação, Mediação e Arbitragem de Conflitos de Consumo: https://www.ciab.pt/
- **CNIACC** — Centro Nacional de Informação e Arbitragem de Conflitos de Consumo: https://www.cniacc.pt/
- **Plataforma europeia de resolução de litígios em linha** (RLL): https://ec.europa.eu/consumers/odr/

---

## 14. Contacto

- **Suporte**: `support@glowrate.io`
- **Privacidade / RGPD**: `privacy@glowrate.io`
- **Menção legal e identidade do editor**: rodapé da aplicação + secção 1 acima
