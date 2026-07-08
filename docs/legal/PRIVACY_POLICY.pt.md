# Política de Privacidade — GlowRate

**Última atualização: 7 de julho de 2026**
**Versão: 1.6 — Processamento de pagamentos migrado para Stripe Managed Payments (Stripe = Merchant of Record, vendas «Sold through Link»)**

---

## 1. Identidade do Responsável pelo Tratamento

O GlowRate (doravante «**o Serviço**») é editado por:

- **Responsável pelo tratamento**: Antoni D'Acampora (pessoa singular)
- **Estabelecimento**: Portugal
- **Email de privacidade**: `privacy@glowrate.io`

O responsável pelo tratamento nos termos do RGPD (Regulamento (UE) 2016/679) e da **Lei n.º 58/2019, de 8 de agosto** (lei portuguesa de execução do RGPD) é o editor do Serviço.

---

## 2. Dados que recolhemos

### 2.1 Dados fornecidos diretamente pelo utilizador
- **Email**: necessário para a criação de conta (Supabase Auth).
- **Nome de utilizador**: escolhido livremente.
- **Palavra-passe**: armazenada exclusivamente em forma de hash (bcrypt via Supabase Auth) — nunca em texto simples.
- **Data de nascimento e país** (opcionais): utilizados para adaptar o conteúdo e verificar a maioridade (mínimo 16 anos, nos termos do Art. 8.º RGPD).
- **Fotografias carregadas**: utilizadas exclusivamente para gerar uma melhoria estética. O utilizador mantém a propriedade das fotos originais e das versões melhoradas (cf. artigo 7.º).

### 2.2 Dados gerados automaticamente

- **Histórico de retoques** (`history`): URL da foto original, categoria/subcategoria, pontuação inicial, variantes geradas, pontuação final, explicações da IA e metadados de pontuação. As fotos originais carregadas e as imagens geradas são armazenadas no Supabase Storage; as entradas do histórico na base de dados Supabase.
- **Browser fingerprint**: um hash derivado de elementos do seu navegador (canvas, user-agent, resolução do ecrã, fuso horário) para limitar o abuso do nível gratuito. Este identificador não é um cookie mas é rastreável — a sua ativação está condicionada ao seu consentimento (cf. artigo 8.º).
- **Endereço IP**: capturado pelas Edge Functions do Supabase por razões de segurança e registado temporariamente.
- **Logs técnicos** (Sentry): rastreamentos de erros incluindo o caminho do pedido e o user-agent (sem corpo do pedido sensível — PII scrubbing ativo).
- **Controlos de segurança automatizados**: cada foto carregada pode ser analisada automaticamente antes do processamento para verificar a conformidade com as nossas condições de utilização — nomeadamente a deteção de imagens que aparentem representar pessoas menores de idade (menos de 18 anos), que são bloqueadas antes de qualquer processamento. Esta análise produz uma estimativa categórica (faixa etária aparente); não cria qualquer modelo biométrico, não identifica ninguém de forma única e não constitui uma identificação biométrica.

### 2.3 Dados biométricos agregados e múltiplas personas (Character Lock — apenas opt-in)

Se ativar a funcionalidade **Character Lock**, pode criar até **5 personagens distintos** (ex.: «Eu», «Maria», «Pai»). Cada personagem é um perfil biométrico independente, gerido e consentido separadamente.

#### Marcadores biométricos agregados (por personagem, tabela `characters`)

**Todos categoriais — ZERO embeddings nem templates biométricos reversíveis.**

- Categoria de tom de pele (`detected_skin_tone`: «light», «medium», «dark»)
- Género detetado (`detected_gender`)
- Faixa etária detetada (`detected_age_group`)
- Pontuação de identidade média (`avg_identity_score`)
- Pontuação de confiança (`confidence_score`)
- Janela deslizante das últimas 5 deteções (`recent_detections`) para o algoritmo de maioria

**A partir da versão 1.3 (Persona Sovereignty V32.8)** é persistido um perfil fenotípico categorial detalhado por personagem (coluna `markers_jsonb`):

- **Fenótipo facial (12 dimensões)**: forma do rosto, testa, sobrancelhas, olhos, nariz, lábios, maçãs do rosto, queixo, mandíbula, pele (Fitzpatrick I-VI + ITA + subtom), cabelo, pelo facial
- **Antropometria cefalométrica (6-8 índices categoriais)**: terços faciais, índice bigonial, DIP relativa, inclinação cantal, índice nasal, plano mandibular — sempre em valores categoriais (nunca coordenadas em pixel)
- **Marcas distintivas (máx. 10 entradas)**: sinais, sardas, cicatrizes, manchas de nascença, vitiligo, tatuagens, piercings — cada uma com tipo + posição relativa + tamanho
- **Morfologia corporal**: somatótipo Sheldon, proporção ombros/ancas, compleição geral

> Estes dados são completamente **categoriais e pseudonimizados** (sem coordenadas em pixel nem embedding 512D). Permitem ao motor de geração respeitar a identidade do utilizador de forma forense sem nunca permitir um reconhecimento biométrico automático.

#### Minimização de dados soft-cap (RGPD Art. 5.º(1)(c))

**Garantia processual V32.8**: o sistema **para automaticamente de recolher novos dados** quando o personagem atinge **20 fotos analisadas** (`SATURATION_PHOTOS = 20`).

#### Impressão estética por personagem (Style Matrix — não biométrica)

Cada personagem pode ser dotado opcionalmente de uma **impressão estética modular** (coluna `style_matrix`), distinta da identidade biométrica — não é um dado biométrico:

- Estética geral (URL de referência + prompt de texto)
- Estilo artístico
- Vestuário preferido, arquitetura/decoração/maquilhagem
- **Âncoras positivas** (máx. 10 tags, elementos requeridos)
- **Âncoras negativas** (máx. 10 tags, elementos proibidos)

> ⚠️ **Apenas modo criativo**: estas preferências estilísticas são injetadas **estritamente e exclusivamente** no modo «Magic Transform» (Creative). O modo «Studio Restore» (Faithful) é hermético a estas definições.

#### Foto de referência (1 por personagem, opcional)

A partir da versão 1.2, **uma foto de referência por personagem** é armazenada no Storage cifrado do Supabase quando ativa a funcionalidade **«Geração a partir de um personagem»**. A foto é acedida exclusivamente através de um URL assinado válido por 1 hora e é imediatamente apagada ao eliminar o personagem ou a conta.

#### O que continuamos a NÃO armazenar
- ❌ Nenhum **embedding facial** (vetor biométrico 512D)
- ❌ Nenhum **template biométrico** que permita reconhecimento facial automático
- ❌ Nenhuma foto de outras pessoas eventualmente presentes nos carregamentos

> ⚠️ **Aviso importante (Art. 9.º RGPD + Lei n.º 58/2019 Art. 9.º)**: a categoria de tom de pele pode, segundo a **Comissão Nacional de Proteção de Dados (CNPD)** e as autoridades europeias, ser considerada como revelando a origem étnica. A foto de referência constitui também um **dado biométrico** em sentido estrito. O conjunto é, portanto, tratado como **dado de categoria especial** nos termos do Art. 9.º RGPD. O seu tratamento só é possível com o seu **consentimento explícito e específico**.

#### Os seus direitos por personagem
- **Renomear / Repor / Eliminar**: em `Definições > Personagens`
- **Eliminação de um personagem**: purga a foto de referência do Storage + todos os marcadores + deteções
- **Revogação global do consentimento**: desativar o Character Lock → todos os personagens ficam em modo leitura

### 2.4 Dados de pagamento (Stripe — pagamento web seguro)

Os pagamentos e subscrições são processados através da **Stripe** (Stripe Payments Europe, Ltd), no âmbito do programa **Stripe Managed Payments**: a Stripe atua como **Merchant of Record** e as compras aparecem como «Sold through Link» (o extrato bancário mostra LINK.COM*). A Stripe trata os dados bancários, a faturação, o IVA (cálculo, cobrança e entrega), os reembolsos, os chargebacks e a segurança dos pagamentos em conformidade com as suas próprias condições e política de privacidade. A GlowRate não recolhe nem armazena diretamente os seus dados bancários completos.

A GlowRate pode receber e armazenar metadados de subscrição e transação transmitidos pela Stripe via webhook, nomeadamente: identificadores de encomenda e subscrição, plano/variante, ciclo de faturação, estado da subscrição, montante, moeda, data — conservados até **10 anos** para as obrigações contabilísticas portuguesas (Código IRC + Decreto Regulamentar). Para o processamento de pagamentos efetuado na qualidade de Merchant of Record, a Stripe atua como responsável pelo tratamento independente. Pode gerir as suas encomendas, subscrições e métodos de pagamento a qualquer momento através de link.com. Política de privacidade da Stripe: https://stripe.com/privacy

---

## 3. Finalidades do tratamento

| Finalidade | Base legal (Art. 6.º RGPD) |
|------------|---------------------------|
| Criação e gestão de conta | Execução do contrato (Art. 6.1.b) |
| Melhoria de fotos por IA | Execução do contrato (Art. 6.1.b) |
| Armazenamento do histórico de retoques | Execução do contrato (Art. 6.1.b) |
| Character Lock — marcadores biométricos | Consentimento explícito (Art. 6.1.a + Art. 9.2.a + Lei 58/2019 Art. 9.º) |
| Segurança, anti-abuso, fingerprint | Interesse legítimo (Art. 6.1.f) — limitação de fraudes do nível gratuito |
| Filtragem de segurança de conteúdos (deteção de imagens de menores, bloqueio antes do processamento) | Interesse legítimo (Art. 6.1.f — proteção de menores) + execução do contrato (Art. 6.1.b — aplicação das condições) |
| Pagamento (Stripe) | Execução do contrato (Art. 6.1.b) |
| Estatísticas de utilização (Analytics) | Consentimento (Art. 6.1.a) — desativável via banner de cookies |
| Logs e depuração (Sentry) | Interesse legítimo (Art. 6.1.f) |
| Obrigações contabilísticas | Obrigação legal (Art. 6.1.c) — Código IRC + Lei 58/2019 |

---

## 4. Destinatários e subcontratantes (Art. 28.º RGPD)

Os seus dados são transmitidos aos seguintes destinatários, abrangidos por acordos de tratamento (DPA) ou atuando como responsáveis pelo tratamento independentes (o caso da Stripe para o pagamento na qualidade de Merchant of Record):

| Subcontratante | Função | Localização | Dados abrangidos | Garantias |
|----------------|--------|------------|-----------------|----------|
| **Supabase** | Alojamento BD + Storage + Auth + Edge Functions | UE (Frankfurt) | Todos os dados | DPA Supabase + alojamento UE |
| **Google Gemini** (Google LLC / Google Cloud) | Análise de visão IA + pontuação + geração de prompts | EUA + UE (Vertex por região) | Fotos carregadas + metadados técnicos | DPA Google Cloud + Cláusulas Contratuais Padrão (CCP 2021/914) |
| **Replicate Inc.** | Geração de imagens via Nano Banana, FLUX 2 Max, FLUX Fill | EUA | Fotos carregadas + prompts gerados | DPA Replicate + CCP |
| **FAL Inc. (fal.ai)** | Geração de imagens fallback (Nano Banana, Flux, Kontext) | EUA | Fotos carregadas (via URL assinado temporário) + prompts | Tratado para inferência IA; retenção do fornecedor sujeita a termos/DPA FAL |
| **Stripe** (Stripe Payments Europe, Ltd — Irlanda / Stripe, Inc. — EUA) | Pagamento web, subscrições, faturação, IVA, reembolsos (Merchant of Record — compras «Sold through Link») | Irlanda + EUA | Metadados de subscrição/encomenda transmitidos via webhook | Política de privacidade Stripe + CCP + EU-US DPF + PCI-DSS |
| **Sentry (Functional Software, Inc.)** | Registo de erros | EUA (opção UE disponível) | Stack traces + metadados técnicos (PII scrubbing ativo) | DPA Sentry + CCP |
| **GitHub** (Microsoft Corp.) | Webhooks de versionamento (apenas admin) | EUA | Sem PII de utilizador | DPA Microsoft + CCP |

### Transferências para fora da UE
As transferências para os EUA (Google, Replicate, FAL, Stripe, Sentry, GitHub) são enquadradas pelas **Cláusulas Contratuais Padrão** (Decisão da Comissão (UE) 2021/914) e, quando aplicável, pelo **Quadro de Privacidade de Dados UE-EUA** (https://www.dataprivacyframework.gov/).

---

## 5. Prazos de conservação

| Dado | Duração |
|------|---------|
| Conta (`auth.users` + `profiles`) | Enquanto a conta estiver ativa. Anonimização após período de inatividade prolongado — recomendação EDPB ≈ 24-36 meses. |
| Fotos originais (Storage) | Máximo 90 dias após a última utilização, salvo conservação explícita. |
| Fotos melhoradas (Storage) | Máximo 365 dias, salvo exportação pelo utilizador. A eliminação é aplicada através de controlos técnicos de retenção, que podem incluir operações de limpeza controladas manualmente e registadas para fins de conformidade. |
| Histórico de retoques (`history`) | Enquanto a conta estiver ativa, com limpezas automáticas antecipadas: as sessões sem resultado selecionado são eliminadas após 30 dias; o histórico de contas gratuitas/inativas é eliminado após 180 dias de inatividade; ou mais cedo, de acordo com a sua preferência de eliminação automática, se configurada. Eliminação em cascata ao apagar a conta, na medida do tecnicamente possível. |
| Marcadores biométricos (`characters`) | Enquanto o Character Lock estiver ativo para esse personagem. Eliminação imediata ao revogar o consentimento, apagar o personagem ou a conta. |
| **Foto de referência do personagem** (Supabase Storage) | Enquanto o personagem existir. Eliminação imediata em cascata ao apagar o personagem ou a conta. |
| **Créditos utilizáveis** | **24 meses** a partir da compra (cf. CGU artigo 3.5). |
| **Registos de transações financeiras** (`credit_transactions`: montante, data, identificadores de encomenda/subscrição Stripe) | **10 anos** — obrigação contabilística portuguesa (Código IRC + Decreto Regulamentar). Ao apagar a conta, estes registos são **anonimizados** (ligação ao identificador de utilizador removida) e conservados de forma pseudonimizada para cumprir esta obrigação legal (Art. 17.3.b RGPD). |
| Logs técnicos Sentry | 30 a 90 dias (retenção Sentry). |
| Browser fingerprint (lado cliente) | Máximo 13 meses (recomendação EDPB harmonizada). |
| Registos internos de auditoria de eliminação e retenção (auditoria de purgas) | 24 meses — utilizados para fins de conformidade, segurança e responsabilização; podem conter o seu identificador de utilizador. |

> **Exceções de conservação**: alguns dados podem ser conservados para além dos prazos indicados quando necessário para a prevenção de fraudes, a segurança do Serviço, a gestão de litígios ou o cumprimento de obrigações legais (nomeadamente contabilísticas — ver as linhas correspondentes da tabela).

---

## 6. Segurança (Art. 32.º RGPD)

- **Cifração**: TLS 1.3 em trânsito; cifração em repouso gerida pela Supabase.
- **Autenticação**: hashing de palavras-passe bcrypt + JWT assinado para sessões.
- **Isolamento**: Row-Level Security (RLS) em 100% das tabelas com dados pessoais.
- **Atomicidade financeira**: operações de créditos protegidas por `SELECT FOR UPDATE` (anti-débito duplo).
- **Controlo de acessos**: apenas os administradores (`role = 'admin'`) acedem às tabelas de administração.
- **Monitorização**: circuit breakers e logs Sentry sem captura de PII do utilizador.

---

## 7. Propriedade das imagens

- As **fotos originais que carrega** permanecem integralmente sua propriedade.
- As **fotos melhoradas geradas pelo Serviço** são também sua propriedade: o utilizador beneficia de uma licença mundial, perpétua, transmissível e exclusiva sobre o resultado do retoque para uso pessoal ou comercial.
- A GlowRate **nunca reutiliza** as suas fotos para treinar os seus modelos nem as divulga publicamente, salvo consentimento explícito através da fila de moderação.

---

## 8. Cookies e rastreadores (ePrivacy + Lei n.º 41/2004)

A GlowRate utiliza os seguintes tipos de rastreadores:

| Tipo | Exemplos | Consentimento necessário? |
|------|----------|--------------------------|
| **Estritamente necessários** | Sessão, preferências de idioma, carrinho de créditos | Não (isento ePrivacy + Art. 5.3 Lei 41/2004) |
| **Medição de audiência** | Analytics (Google Analytics 4 / GA4) | **Sim** |
| **Identificador de rastreamento não-cookie** | Browser fingerprint (canvas + UA + ecrã + fuso horário, com hash) | **Sim** |
| **Terceiro de pagamento** | Cookies Stripe (Checkout / Link) na página de pagamento alojada | **Sim** (incluído no consentimento de pagamento) |

O quadro aplicável é o **RGPD** combinado com a **Lei n.º 41/2004** (transposição portuguesa da Diretiva ePrivacy) e as **Orientações da CNPD** + **Orientações EDPB 03/2022** sobre consentimento válido para cookies.

Pode a qualquer momento:
- Aceitar ou recusar todos ou parte dos rastreadores através do **banner de cookies** apresentado na sua primeira visita
- Modificar a sua escolha através do link «Gerir cookies» no rodapé

O consentimento é registado no LocalStorage do seu navegador (chave `glowrate_cookie_consent`).

---

## 9. Os seus direitos (Art. 15.º a 22.º RGPD + Lei 58/2019)

A qualquer momento, a partir da sua conta ou por email para `privacy@glowrate.io`, pode:

| Direito | Como exercer |
|---------|-------------|
| **Acesso** (Art. 15.º) | Perfil + Histórico visíveis diretamente na aplicação |
| **Retificação** (Art. 16.º) | Modificar o seu perfil em `Definições` |
| **Apagamento / Direito a ser esquecido** (Art. 17.º) | Botão «Eliminar a minha conta e os meus dados» em `Perfil` — eliminação imediata de: conta, perfil, fotos Storage, marcadores biométricos, histórico. Os **registos de transações financeiras** são **anonimizados** e conservados 10 anos por obrigação contabilística portuguesa (Art. 17.3.b RGPD). A eliminação de uma entrada individual do histórico remove também, na medida do tecnicamente possível, as imagens armazenadas associadas. |
| **Limitação** (Art. 18.º) | A pedido para `privacy@glowrate.io` |
| **Portabilidade** (Art. 20.º) | Exportação ZIP (fotos) + JSON (dados) a pedido para `privacy@glowrate.io` |
| **Oposição** (Art. 21.º) | Desativar analytics via banner de cookies + desativar Character Lock em `Definições` |
| **Revogação do consentimento** (Art. 7.3) | Banner de cookies + desativar Character Lock + eliminação da conta |
| **Reclamação junto da autoridade de controlo** | **CNPD** — Comissão Nacional de Proteção de Dados — https://www.cnpd.pt/ — pode apresentar reclamação a qualquer momento. Os residentes de outros Estados-Membros da UE também podem contactar a sua autoridade nacional (mecanismo de balcão único, Art. 56.º RGPD). |

**Prazo de resposta**: máximo 1 mês (Art. 12.3 RGPD), geralmente imediato para a eliminação de conta.

---

## 10. Menores

O Serviço é proibido a menores de 16 anos (Art. 8.º RGPD + Lei 58/2019 Art. 16.º). Se detetarmos que uma conta pertence a um menor de 16 anos sem consentimento parental, a conta será suspensa e os dados eliminados (transações financeiras anonimizadas nos termos do artigo 5.º).

---

## 11. Transparência sobre IA generativa (Regulamento IA 2024)

A GlowRate utiliza modelos de inteligência artificial generativa (Google Gemini, modelos via Replicate, FAL Inc.). Em conformidade com o artigo 50.º do Regulamento (UE) 2024/1689 («Regulamento IA»):
- As imagens geradas pela GlowRate são **conteúdo gerado por IA** e podem conter marcação técnica (marca d'água / metadados SynthID) quando o modelo de origem os gera.
- A IA pode produzir resultados inesperados ou imperfeitos. A GlowRate não pode ser responsabilizada por um resultado de IA considerado insatisfatório — ver Condições Gerais de Utilização.

---

## 12. Encarregado de Proteção de Dados (EPD)

O Encarregado de Proteção de Dados (EPD) será designado assim que os limiares previstos no **Art. 37.º RGPD** e na **Lei n.º 58/2019** sejam atingidos (nomeadamente em caso de tratamento biométrico sistemático em larga escala). Até então, qualquer pedido relativo à proteção de dados pode ser dirigido a `privacy@glowrate.io`.

---

## 13. Utilizadores internacionais

A GlowRate é editada a partir de Portugal e está em conformidade com o **RGPD (UE)** e a **Lei n.º 58/2019**. O Serviço é, no entanto, acessível mundialmente.

- **Residentes na UE**: os seus dados beneficiam plenamente das garantias do RGPD. **A autoridade principal é a CNPD (Portugal)** ao abrigo do mecanismo de balcão único (Art. 56.º RGPD).
- **Residentes no Reino Unido**: os seus dados estão protegidos de forma equivalente pelo **UK GDPR**. Pode exercer os seus direitos através da **Information Commissioner's Office (ICO)** — https://ico.org.uk/.
- **Residentes na Califórnia (EUA)**: beneficia dos direitos adicionais previstos no **California Consumer Privacy Act (CCPA)**. Envie o seu pedido CCPA para `privacy@glowrate.io` com a menção «CCPA Request».
- **Outros residentes**: os seus dados são tratados de acordo com os padrões do RGPD a título de proteção voluntária.

O RGPD aplica-se de pleno direito (Art. 3.2) a qualquer utilizador cujos dados sejam tratados por um editor estabelecido na União Europeia, independentemente do local de residência.

---

## 14. Modificações desta política

Qualquer alteração substancial será notificada por email aos utilizadores ativos pelo menos 30 dias antes da entrada em vigor. A versão atual está sempre acessível a partir do rodapé do Serviço.

---

*GlowRate — Política de Privacidade v1.4 — 13 de junho de 2026*
