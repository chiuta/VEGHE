[Română](../README.md) · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Русский](README.ru.md) · [Български](README.bg.md) · [Српски](README.sr.md) · [Македонски](README.mk.md) · [Русиньскый](README.rue.md) · [Slovenčina](README.sk.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Hrvatski](README.hr.md) · [Shqip](README.sq.md) · [Ελληνικά](README.el.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Հայերեն](README.hy.md) · [ייִדיש](README.yi.md) · [Romani čhib](README.rmy.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

# VEGHE — comunicar observações à ASFAN

Uma aplicação gratuita, de código aberto e sem rastreio (trade-free) com a qual qualquer pessoa pode comunicar uma observação (UAP/OVNI) à ASFAN-Roménia: **quando, onde, o quê, em que direção, com que provas**.

O mesmo código é um **sítio web** (PWA, funciona offline, GitHub Pages), uma aplicação **Android** (APK) e uma aplicação **iOS** (IPA), compiladas com o Capacitor através do GitHub Actions.

## O que faz
- Um formulário de 7 passos alinhado com a **base de dados da ASFAN**: data (dia/mês/ano, também aproximada) e hora (exata ou «noite, 22–23»), duração, direção, descrição, condições, testemunhas e contacto, provas, explicações excluídas.
- **Código único** no formato ASFAN `AAAAMMDDa` (a letra aumenta quando há vários casos no mesmo dia; o código é provisório até a ASFAN o confirmar).
- **Contexto astronómico calculado localmente**: posição do Sol (dia/crepúsculo/noite) e fase da Lua no momento da observação.
- GPS, bússola e fotografias (os metadados EXIF/GPS são removidos automaticamente; as fotografias são redimensionadas para 1600 px no máximo).
- Os relatórios ficam **apenas no seu dispositivo**. Sem contas, sem anúncios, sem análises.
- Envio: o menu de partilha do telemóvel (relatório HTML + JSON + fotografias), um e-mail para a ASFAN ou, opcionalmente, um POST JSON para um URL seu.
- **Exportação ASFAN (CSV)** com as 27 colunas exatas da base de dados da ASFAN, mais colunas adicionais; importação de JSON/CSV (também a partir do Excel romeno).
- 27 idiomas: ro, en, fr, it, es, pt, de, hu, uk, ru, bg, sr, mk, rue, sk, cs, pl, hr, sq, el, tr, crh, hy, yi, rmy, eo, la.

## Instalação
- **Sítio web / PWA**: https://veghe.chiuta.ro/app/ — no telemóvel, escolha «Adicionar ao ecrã principal».
- **Android**: descarregue `VEGHE-android.apk` da página Releases e permita a instalação de origens desconhecidas.
- **iOS**: o workflow produz um **IPA não assinado** (`VEGHE-ios-unsigned.ipa`) que pode ser instalado com AltStore, Sideloadly ou SideStore, usando o seu próprio Apple ID.

## Privacidade
Os relatórios ficam no seu dispositivo até decidir enviá-los. Pode comunicar de forma anónima. Para pedidos relativos a dados pessoais escreva à ASFAN-Roménia (assunto «[GDPR]»): asfanufo@yahoo.com — https://site.asfan.online

## Desenvolvimento local
```bash
npm ci
npm run check     # checks translations and syntax
npm run serve     # http://localhost:8080
```
Os projetos `android/` e `ios/` são gerados (não versionados); consulte o README principal (em romeno) para todos os passos de compilação.

## Limites conhecidos
- A bússola do telemóvel tem uma precisão de cerca de ±10–15° e não corrige a declinação magnética; os campos podem ser editados manualmente.
- Uma ligação `mailto:` não pode anexar ficheiros; para enviar anexos use «Enviar / partilhar» e escolha a sua aplicação de e-mail.
- Guarde separadamente as fotografias originais (com EXIF).

## Licença
Apache-2.0.
