# Volta ao mundo em livros

Aplicativo para duas pessoas lerem um livro de cada país: mapa, sorteio, estantes, passaporte e notas.

É uma página estática, sem etapa de montagem. Abra com qualquer servidor local, por exemplo `python3 -m http.server`.

- `livros.js`: a estante, com um livro por linha.
- `config.js`: dados do Firebase e a versão. Com `FIREBASE=null`, o app funciona como demonstração. Mude `VERSAO` a cada atualização para os celulares recarregarem. Toda versão nova ganha também uma linha em `MUDOU`, no `ajuda.js`: é o aviso “O que mudou”, que aparece uma vez para cada pessoa.
- `firestore-regras.txt`: regras do banco. Os e-mails reais ficam só no painel do Firebase.

Notas, recados e e-mails nunca entram neste repositório.

Contornos dos estados: @svg-maps/brazil, de Victor Cazanave (CC BY 4.0).

Leitura do texto das capas (pasta leitor): Tesseract.js e dados de português do Tesseract (licença Apache 2.0).
