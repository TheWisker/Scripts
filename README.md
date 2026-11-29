<h1 align="center">Stellarch Scripts</h1>
<div align="center">
    <a href="https://github.com/TheWisker/Scripts">
        <img width="400" src="./assets/logo.png">
    </a>
</div>
<p align="center">Stellarch Distro Scripts Sources</p>

<h2 align="center">Index</h2>

<div align="center">

  [Description][description]

  [Features][features]

  [Installation][installation]

  [Usage][usage]

  [License][license]

</div>

<h2 align="center">Description [<a href="https://github.com/TheWisker/Scripts#index">↑</a>]</h2>

<p align="center">A collection of system and user-level utility scripts and shared libraries for the <b>Stellarch</b> Arch Linux distribution.</p>

<h2 align="center">Features [<a href="https://github.com/TheWisker/Scripts#index">↑</a>]</h2>

This repository provides core automation and maintenance tools for **Stellarch**:

- **System & Repository Management**: `fusion` (full system/AUR/GitYank updater), `gityank` (parallel Git repository sync), `sysadm` (system administration).
- **Boot & Failsafe**: `failsafe-check` (Btrfs boot rollback reporter), `grub-fbk` (GRUB fallback EFI sync).
- **Storage & Synchronization**: `usbmnt` (udiskie USB event handler), `usyncb` (Unison USB sync), `crypta` (encrypted vault management), `simorg`, `wiper`, `xtractor`.
- **Maintenance & Utilities**: `optimus` (system/user cleanup and optimization), `sentinel`, `novacast`, `caffine`, `gamespark`, `videomizer`, `yt-musik`, `webspy`, `resort`, `fuzind`.
- **Shared Libraries**: `inout`, `utils`, `parallel`, `fzflib`, `pdfbox`.

<h2 align="center">Installation [<a href="https://github.com/TheWisker/Scripts#index">↑</a>]</h2>

Symlink all binaries and libraries into `/usr/local/bin` and `/usr/local/lib` using the provided symlink script (automatically invoked by `gityank` in Stellarch):

```bash
./scripts/symlink.sh
```

<h2 align="center">Usage [<a href="https://github.com/TheWisker/Scripts#index">↑</a>]</h2>

Once symlinked, all scripts are available in `/usr/local/bin`:

```bash
fusion update
gityank user
optimus user
```

<h2 align="center">License [<a href="https://github.com/TheWisker/Scripts#index">↑</a>]</h2>

Licensed under the [GPL-3.0](./LICENSE) license.

<h2 align="center">Author</h2>
<div align="center">
    <a href="https://github.com/TheWisker">
        <img width="200" height="200" src="./assets/profile.png"></img>
    </a>
</div>
<h4 align="center">TheWisker</h4>

[description]: https://github.com/TheWisker/Scripts#description-
[features]: https://github.com/TheWisker/Scripts#features-
[installation]: https://github.com/TheWisker/Scripts#installation-
[usage]: https://github.com/TheWisker/Scripts#usage-
[license]: https://github.com/TheWisker/Scripts#license-
