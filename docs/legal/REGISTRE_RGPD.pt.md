# Registo das Atividades de Tratamento — GlowRate

**Artigo 30.º RGPD + Lei n.º 58/2019 — Mantido pelo Responsável pelo Tratamento**
**Última atualização: 7 de julho de 2026 | Versão 1.5 — Migração dos pagamentos para Stripe Managed Payments (Stripe = Merchant of Record)**

---

## Identidade do Responsável pelo Tratamento

- **Serviço**: GlowRate
- **Responsável pelo tratamento**: Antoni D'Acampora (pessoa singular)
- **Estabelecimento**: Portugal
- **Contacto**: `privacy@glowrate.io`
- **EPD**: a designar se os limiares do Art. 37.º RGPD + Lei 58/2019 Art. 9.º forem atingidos. Até então, contacto via `privacy@glowrate.io`.
- **Representante UE**: não necessário (o editor está estabelecido na UE — Portugal)
- **Autoridade de controlo competente**: **CNPD** (Comissão Nacional de Proteção de Dados) — https://www.cnpd.pt/

---

## Tratamento n.º 1 — Gestão de contas de utilizadores

| Campo | Valor |
|-------|-------|
| **Finalidade** | Criação de conta, autenticação, gestão do perfil de utilizador |
| **Base legal** | Execução do contrato (Art. 6.1.b RGPD) |
| **Categorias de dados** | Email, palavra-passe (em hash), nome de utilizador, língua, data de nascimento, país |
| **Categorias de pessoas** | Utilizadores registados |
| **Destinatários** | Editor GlowRate (interno); Supabase Inc. (subcontratante de alojamento) |
| **Transferências para fora da UE** | Não (Supabase EU Frankfurt) |
| **Duração de conservação** | Enquanto a conta estiver ativa; anonimização após inatividade prolongada (recomendação EDPB ≈ 24-36 meses). |
| **Medidas de segurança** | TLS 1.3, hash bcrypt, RLS PostgreSQL, JWT assinado |

---

## Tratamento n.º 2 — Melhoria de fotos por IA

| Campo | Valor |
|-------|-------|
| **Finalidade** | Geração de versões melhoradas de fotos carregadas |
| **Base legal** | Execução do contrato (Art. 6.1.b RGPD) |
| **Categorias de dados** | Fotos carregadas, prompts gerados, pontuações quantum |
| **Categorias de pessoas** | Utilizadores registados |
| **Destinatários** | Google LLC (Gemini); Replicate Inc. (Nano Banana, FLUX); FAL Inc. fal.ai (fallback de geração); Supabase (Storage) |
| **Transferências para fora da UE** | Sim — EUA (Google US, Replicate US, FAL US) |
| **Garantias de transferência** | Cláusulas Contratuais Padrão (CCP 2021/914); Quadro de Privacidade de Dados UE-EUA quando aplicável |
| **Duração de conservação** | Fotos originais: máx. 90 dias; Fotos melhoradas: máx. 365 dias (eliminação aplicada através de controlos técnicos de retenção, atualmente incluindo operações de limpeza controladas manualmente e auditadas, na pendência da automatização completa); Histórico: limpezas automáticas antecipadas — sessões sem resultado selecionado após 30 dias, contas gratuitas/inativas após 180 dias de inatividade, ou preferência do utilizador `auto_delete_days` (medida de minimização, Art. 5.1.c); eliminação em cascata ao apagar a conta. A eliminação é desencadeada ao nível aplicacional; as cópias de segurança e regras de ciclo de vida do Supabase podem prolongar a retenção ao nível da infraestrutura. |
| **Medidas de segurança** | TLS 1.3 em trânsito; cifração em repouso Supabase; RLS na tabela `history`; sem reutilização para treino. **Retenção aplicada através de**: purga automática diária do histórico (pg_cron → `purge_expired_history`, com função de pré-visualização apenas de leitura `purge_expired_history_preview`); limpeza do Storage em modo dry-run por defeito, execução destrutiva apenas manual sob autorização forte (service-role + segredo) — **sem eliminação automatizada do Storage**; registo de auditoria das eliminações (`data_purge_audit`) para fins de responsabilização (conservado 24 meses). |

---

## Tratamento n.º 3 — Character Lock multi-personagem (marcadores biométricos + foto de referência)

| Campo | Valor |
|-------|-------|
| **Finalidade** | Preservação da identidade visual entre sessões de retoque + geração de novas imagens a partir do perfil de um personagem (Magic Transform B.2) |
| **Base legal** | **Consentimento explícito e específico por personagem** (Art. 6.1.a + Art. 9.2.a RGPD + Lei 58/2019 Art. 9.º — dado sensível) |
| **Categorias de dados** | (1) Marcadores agregados por personagem: tom de pele, género, faixa etária, pontuação de identidade, janela deslizante das últimas 5 deteções; (2) **Foto de referência** por personagem (1 foto, auto/user override); (3) URL de referência de estilo e prompt de texto (opcional) |
| **Dado sensível Art. 9.º** | **SIM — dupla sensibilidade**: o tom de pele pode revelar a origem étnica E a foto de referência é um dado biométrico em sentido estrito |
| **Categorias de pessoas** | Utilizadores registados que ativaram explicitamente o Character Lock para pelo menos um personagem (`gdpr_consent_given = true` em `characters`) |
| **Limite por utilizador** | 5 personagens máximo |
| **Destinatários** | Editor GlowRate (interno); Supabase (alojamento BD + Storage cifrado); Google Gemini + Replicate + FAL Inc. (análise + geração, foto de referência transmitida via URL assinado durante a inferência) |
| **Transferências para fora da UE** | Sim — a foto de referência passa pelo Google US (Gemini), Replicate US e FAL US durante as gerações «a partir do personagem» e sinergia. Cobertas por CCP 2021/914 + EU-US DPF |
| **Duração de conservação** | Enquanto o personagem existir E o Character Lock estiver ativo para esse personagem; eliminação imediata (Storage + BD em cascata) ao revogar o consentimento, eliminar o personagem ou a conta |
| **Medidas de segurança** | RLS estrita (`auth.uid() = user_id` em `characters` + RLS bucket Storage privado); **sem embedding facial** armazenado; URL assinado 1h para acesso à foto de referência; consentimento com carimbo de data/hora por personagem (`gdpr_consent_date`); modo de maioria window=5; Anti-Drift Guard universal (mudança de género + salto de idade radical bloqueados) |
| **AIPD** | **Reforçada** — AIPD formal recomendada antes da produção pública devido ao armazenamento da foto de referência (Art. 9.º estrito). EPD obrigatório se scale > 1000 utilizadores ativos com Character Lock + foto de referência (Lei 58/2019 Art. 9.º) |

---

## Tratamento n.º 4 — Pagamento, subscrições e faturação (Stripe)

| Campo | Valor |
|-------|-------|
| **Finalidade** | Compra de créditos e gestão de subscrições através da Stripe Managed Payments (Stripe = Merchant of Record, vendas «Sold through Link») |
| **Base legal** | Execução do contrato (Art. 6.1.b); Obrigação legal (Art. 6.1.c) para conservação contabilística |
| **Categorias de dados** | Identificadores de encomenda e subscrição Stripe, plano/variante, ciclo de faturação, estado, montante, moeda, data (sem número de cartão armazenado na GlowRate) |
| **Categorias de pessoas** | Utilizadores que efetuaram uma compra ou subscreveram um plano |
| **Destinatários** | Stripe (Stripe Payments Europe, Ltd — IE / Stripe, Inc. — US) — Merchant of Record via Link: gere cartões, IVA (cálculo, cobrança, entrega), reembolsos, chargebacks, atuando como responsável pelo tratamento independente; Autoridade Tributária e Aduaneira em caso de controlo |
| **Transferências para fora da UE** | Sim — Stripe, Inc. US (CCP 2021/914 + EU-US DPF) |
| **Duração de conservação** | **10 anos** (obrigação contabilística portuguesa — Código IRC + Decreto Regulamentar). Ao apagar a conta: anonimização (ligação `user_id` removida) e conservação pseudonimizada para esta obrigação legal (Art. 17.3.b RGPD). |
| **Medidas de segurança** | PCI-DSS compliance na Stripe; sem dados de cartão armazenados na GlowRate; webhooks assinados Stripe (verificação de assinatura) |

---

## Tratamento n.º 5 — Segurança, anti-abuso, fingerprint

| Campo | Valor |
|-------|-------|
| **Finalidade** | Limitação de fraudes do nível gratuito, prevenção de abusos |
| **Base legal** | Interesse legítimo (Art. 6.1.f); Consentimento (Art. 6.1.a) para o browser fingerprint |
| **Categorias de dados** | Endereço IP (transitório), user-agent, browser fingerprint com hash (canvas + UA + ecrã + fuso horário) |
| **Categorias de pessoas** | Todos os visitantes e utilizadores |
| **Destinatários** | Editor GlowRate; Sentry (logs) |
| **Transferências para fora da UE** | Sentry US (CCP) |
| **Duração de conservação** | IP: logs Edge Functions Supabase ~30 dias; Fingerprint LocalStorage: máx. 13 meses |
| **Medidas de segurança** | Hash djb2 do fingerprint (não reversível), PII scrubbing Sentry, header `X-Device-FP` apenas no servidor |

---

## Tratamento n.º 6 — Medição de audiência (Analytics)

| Campo | Valor |
|-------|-------|
| **Finalidade** | Estatísticas de utilização, melhoria UX |
| **Base legal** | Consentimento (Art. 6.1.a — Lei n.º 41/2004 Art. 5.º + Orientações EDPB 03/2022) |
| **Categorias de dados** | Eventos anonimizados (`glow_up_start`, `variant_selected`, `refine_clicked`), percurso UI, duração da sessão |
| **Categorias de pessoas** | Utilizadores que consentiram via banner de cookies |
| **Destinatários** | Google Analytics 4 (Google LLC) |
| **Transferências para fora da UE** | Sim — EUA (CCP + DPF) |
| **Duração de conservação** | 14 meses (parâmetro GA4 predefinido) |
| **Medidas de segurança** | Anonimização de IP ativada; sem identificadores diretos enviados; carregamento condicionado ao consentimento |

---

## Tratamento n.º 7 — Logs técnicos e depuração

| Campo | Valor |
|-------|-------|
| **Finalidade** | Deteção e correção de incidentes técnicos |
| **Base legal** | Interesse legítimo (Art. 6.1.f) |
| **Categorias de dados** | Stack traces, caminho do pedido, user-agent, código de erro (sem corpo do pedido sensível) |
| **Categorias de pessoas** | Todos os utilizadores em caso de erro aplicacional |
| **Destinatários** | Sentry (Functional Software, Inc.) |
| **Transferências para fora da UE** | Sim — EUA (CCP) |
| **Duração de conservação** | 30 a 90 dias (retenção Sentry) |
| **Medidas de segurança** | PII scrubbing ativo (`beforeSend` filtra emails, tokens, IPs em claro) |

---

## Tratamento n.º 8 — Moderação comunitária (opt-in)

| Campo | Valor |
|-------|-------|
| **Finalidade** | Validação manual de conteúdos submetidos por utilizadores |
| **Base legal** | Consentimento (Art. 6.1.a) — submissão voluntária à `moderation_queue` |
| **Categorias de dados** | Fotos submetidas, categoria, motivo de rejeição quando aplicável |
| **Destinatários** | Moderadores (admin GlowRate) |
| **Transferências para fora da UE** | Não |
| **Duração de conservação** | 30 dias após estado `approved`; imediata se `rejected`; em cascata ao apagar a conta |
| **Medidas de segurança** | RLS utilizador/admin; logs de moderação com carimbo de data/hora |

---

## Tratamento n.º 9 — Filtragem de segurança de conteúdos (deteção de imagens de menores)

| Campo | Valor |
|-------|-------|
| **Finalidade** | Análise automatizada de cada foto carregada, antes do processamento, para aplicar a proibição de imagens que representem menores (menos de 18 anos), proteger os menores e fazer cumprir as condições |
| **Base legal** | Interesse legítimo (Art. 6.1.f — proteção de menores, prevenção de abusos); execução do contrato (Art. 6.1.b — aplicação das condições) |
| **Categorias de dados** | Foto carregada; resultado da análise de segurança (estimativa categórica de faixa etária aparente). **Sem modelo biométrico, sem identificação única da pessoa — não se trata de uma identificação biométrica** |
| **Categorias de pessoas** | Utilizadores que carregam fotos |
| **Destinatários** | Google LLC (Gemini — análise de visão); Supabase (infraestrutura) |
| **Transferências para fora da UE** | Sim — Google US (CCT 2021/914 + EU-US DPF quando aplicável) |
| **Duração de conservação** | O resultado da filtragem está ligado à análise em causa; não é constituído qualquer perfil de segurança dedicado. No fluxo normal, as imagens bloqueadas antes do processamento não são conservadas no histórico e nenhum crédito é debitado |
| **Medidas de segurança** | Bloqueio antes do processamento e antes do débito de créditos no fluxo normal; salvaguarda defensiva do lado do servidor no momento da geração; mensagens neutras apresentadas ao utilizador |

---

## Síntese — Matriz das transferências para fora da UE

| Subcontratante | País | Dados | Garantia |
|----------------|------|-------|----------|
| Google LLC (Gemini) | US (+EU Vertex) | Fotos + metadados | DPA Google + CCP 2021/914 + DPF |
| Replicate Inc. | US | Fotos + prompts | DPA Replicate + CCP |
| FAL Inc. (fal.ai) | US | Fotos (URL assinado temp.) + prompts | CCP aplicáveis |
| Stripe, Inc. (via Stripe Payments Europe, Ltd — IE) | US | Identificadores subscrição/encomenda + montante | Política de privacidade Stripe + CCP + EU-US DPF + PCI-DSS |
| Sentry | US (opção EU) | Logs técnicos | DPA Sentry + CCP |
| Microsoft (GitHub) | US | Webhooks admin (sem PII de utilizador) | DPA Microsoft + CCP |
| Supabase | EU (Frankfurt) | Todos os dados | DPA Supabase + alojamento EU |

---

## Procedimento em caso de violação de dados (Art. 33.º-34.º RGPD + Lei 58/2019 Art. 26.º)

1. **Deteção**: alertas Sentry + monitorização Supabase + comunicação do utilizador
2. **Avaliação**: equipa técnica em 12h para qualificar o risco (baixo / médio / elevado)
3. **Notificação à CNPD**: em 72h se houver risco para os direitos e liberdades — formulário online https://www.cnpd.pt/comunicar-violacao/
4. **Notificação aos utilizadores**: sem demora se o risco for elevado
5. **Documentação**: adição ao registo interno de incidentes
