# ADR 0002: Identidade com Firebase Authentication (Google + E-mail/Senha) e Allowlist Fail-Closed

- **Status:** Aceito
- **Data:** 2026-12-21

## Contexto

O usuário precisa acessar o **Hub** e os 4 aplicativos futuros com uma identidade unificada, usando **Login com Google** ou **E-mail e Senha**, enquanto qualquer pessoa não autorizada deve ser bloqueada imediatamente — inclusive caso consiga criar uma conta ou autenticar-se no provedor.

Avaliamos anteriormente:
- **Login com Apple:** descartado no momento devido ao custo recorrente de US$ 99/ano do Apple Developer Program.
- **Pocket ID / Authelia:** Pocket ID suporta apenas passkeys (sem senha ou login social Google); Authelia não atua como cliente social Google nativo.
- **Hub como provedor OAuth/OIDC próprio (IdP):** no Starter Tier gratuito não há Secret Manager para guardar e rotacionar chaves criptográficas de assinatura de tokens com segurança, e reimplementar um IdP próprio aumentaria drasticamente a superfície de ataque quando o próprio Firebase Authentication já compartilha o mesmo cadastro de usuários e `uid` entre todos os serviços do projeto GCP.
- **2FA TOTP obrigatória em E-mail/Senha:** no Firebase, MFA TOTP exige upgrade para o *Firebase Authentication with Identity Platform* (sujeito a faturamento além da camada básica), conflitando com a meta de custo zero sem cartão.

## Alternativas consideradas

1. **Apenas Login com Google:** máxima segurança (herda a 2FA da conta Google), mas não atende ao desejo explícito de também permitir entrada por e-mail e senha.
2. **Provedor de autenticação artesanal em Node + Firestore:** alto risco criptográfico e operacional sem cofre dedicado de segredos.
3. **Firebase Authentication (Google + E-mail/Senha com e-mail verificado) + Allowlist Fail-Closed dupla:** delega criptografia de senhas, proteção anti-força-bruta e emissão de JWTs ao Google, exigindo e-mail verificado e checagem estrita de allowlist tanto na API quanto no banco.

## Decisão

1. Utilizar **Firebase Authentication** do projeto GCP como provedor único de identidade para o Hub e todos os aplicativos do MyLife, habilitando **Google Sign-In** e **Email/Password**.
2. Remover a exigência de 2FA TOTP própria nesta fase, compensando com três controles obrigatórios:
   - **Allowlist fail-closed dupla:** lista explícita de e-mails autorizados validada no backend (após `verifyIdToken` do Firebase Admin SDK) **e** nas regras `firestore.rules`. Se a allowlist estiver vazia, ausente ou inválida, **todo acesso é negado (`403`)**.
   - **Verificação obrigatória de e-mail (`email_verified == true`):** contas por e-mail/senha sem verificação concluída são recusadas mesmo que o endereço conste na allowlist.
   - **Proteções nativas do Firebase Auth:** proteção contra enumeração de contas e limitação automática de tentativas de login.
3. O Hub deixa de emitir tokens próprios e atua como **portal central, catálogo de apps e guardião da configuração de acesso**.

## Consequências

- O mesmo usuário possui exatamente o mesmo `uid` no Hub, Estoque, Escola, Financeiro e Jogo.
- Nenhuma senha nem chave privada de assinatura de sessão passa pelo código do MyLife.
- Terceiros que auto-hospedarem o MyLife só precisam habilitar Google e Email/Password no próprio projeto Firebase e declarar seu e-mail na configuração da instância.

## Riscos aceitos

- **Ausência de 2FA própria no login por senha:** se o proprietário cadastrar uma senha fraca ou reutilizada para o próprio e-mail autorizado e ela vazar, um atacante com acesso à senha poderia autenticar-se. Mitigação recomendada: usar preferencialmente o botão **Entrar com Google** (protegido pela 2FA da conta Google) e senha longa exclusiva caso utilize o login por senha; 2FA opcional poderá ser reavaliada no futuro.
- **Sessão web por origem (`.cloud.run` separados):** no navegador, o Firebase Auth persiste a sessão por origem (`IndexedDB`/`localStorage`). Se cada app rodar em um subdomínio `<app>.cloud.run` separado, a primeira visita a cada app exige 1 clique de login (instantâneo com sessão Google ativa). A unificação sob uma única origem com roteamento por caminho será avaliada na Fase 3.
- **Sem Login com Apple inicial:** adiado conscientemente por custo (US$ 99/ano).
