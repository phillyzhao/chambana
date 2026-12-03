# Chambana before the homepage cleanup

The `site/` directory reproduces every tracked file from commit `8a424637627fb2f8a2c4f557b20f5d3a4ceba965`. Its Git tree ID is `6f6c4e7f820f0e75614828630779bc686e7ac77a`. It includes the member app, design demos, owner tools, database migrations, tests, assets and deployment notes.

`workspace-extras.tar.gz.enc` contains 113 previously untracked project files, including original design work, research and personal reference material, plus 13 files from earlier local archives. These files are encrypted for private recovery by the owner.

The recovery passphrase is on the owner’s Crucial X10 in `Chambana/archives/private-pre-homepage-2026-12-03/workspace-extras.passphrase`. From the directory containing the encrypted file, use OpenSSL to recover the compressed tar archive.

```sh
openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 -md sha256 -in workspace-extras.tar.gz.enc -out workspace-extras.tar.gz -pass file:"/Volumes/Crucial X10/Chambana/archives/private-pre-homepage-2026-12-03/workspace-extras.passphrase"
shasum -a 256 workspace-extras.tar.gz
```

The expected SHA-256 of the decrypted archive is `a4afbf12b63f766e2a983870260a8d0d46df73dc9cc3e1f8abb1e1592446c0ed`. The encrypted file has SHA-256 `246e963456e33e3fde3e0d827369d4209740634f4e4dfe16c453f7fc3811ce46`.

Private environment files and local test artifacts are backed up separately on the SSD. Dependencies, build caches, OS metadata and live service data are outside this source snapshot.
