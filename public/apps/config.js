/* Configuración de la lista: secciones, sistemas, gestores de paquetes y etiquetas.
   Añadir un sistema o una sección se hace aquí. */
const SEC = {
  d: { n: 'PC', f: 'desktop' },
  m: { n: 'Móvil', f: 'mobile' },
  c: { n: 'Nube', f: 'cloud' }
}
const SYS = {
  // st: clave de status; sin st, todo está disponible
  win: { n: 'Windows', s: 'dv', st: 'win', def: 'k' },
  mac: { n: 'macOS', s: 'dv', st: 'mac', tip: 'Necesita Homebrew.' },
  arch: {
    pm: 'pacman · yay',
    n: 'Arch',
    s: 'dv',
    st: 'linux',
    lx: 1,
    tip: 'yay cubre los repositorios oficiales y AUR.',
    flat: 'sudo pacman -S --needed flatpak'
  },
  fedora: {
    pm: 'dnf',
    n: 'Fedora',
    s: 'dv',
    st: 'linux',
    lx: 1,
    tip: 'Usa los repositorios de Fedora y RPM Fusion.',
    flat: 'sudo dnf install https://mirrors.rpmfusion.org/free/fedora/rpmfusion-free-release-$(rpm -E %fedora).noarch.rpm https://mirrors.rpmfusion.org/nonfree/fedora/rpmfusion-nonfree-release-$(rpm -E %fedora).noarch.rpm'
  },
  debian: {
    pm: 'apt',
    n: 'Debian',
    s: 'dv',
    st: 'linux',
    lx: 1,
    tip: 'Usa apt.',
    flat: 'sudo apt install flatpak'
  },
  ubuntu: {
    pm: 'apt',
    n: 'Ubuntu',
    s: 'dv',
    st: 'linux',
    lx: 1,
    base: 'debian',
    img: 'icons/ubuntu.svg',
    tip: 'Nombres de Ubuntu 26.04. Algunas apps llegan como Snap.',
    flat: 'sudo apt install flatpak'
  },
  mint: {
    pm: 'apt',
    n: 'Mint',
    s: 'dv',
    st: 'linux',
    lx: 1,
    base: 'debian',
    img: 'icons/linuxmint.svg',
    tip: 'Nombres de Linux Mint 22.3.',
    flat: 'sudo apt install flatpak'
  },
  suse: {
    pm: 'zypper',
    n: 'openSUSE',
    s: 'dv',
    st: 'linux',
    lx: 1,
    tip: 'Usa zypper.',
    flat: 'sudo zypper install flatpak'
  },
  nixos: {
    pm: 'nix',
    n: 'NixOS',
    s: 'dv',
    st: 'linux',
    lx: 1,
    tip: 'Va en configuration.nix; después, sudo nixos-rebuild switch. Docker, VirtualBox, Steam y KDE Connect funcionan mejor activando su módulo.'
  },
  web: { n: 'Web', s: 'c' },
  android: { n: 'Android', s: 'm' },
  ios: { n: 'iOS', s: 'm', st: 'ios' }
}
const MGR = [
  // orden en que salen en el comando: [gestor, varios, uno]
  ['winget', 'winget install -e '],
  ['dnf', 'sudo dnf install --skip-unavailable ', 'sudo dnf install '],
  ['apt', 'sudo apt install '],
  ['zypper', 'sudo zypper --ignore-unknown install ', 'sudo zypper install '],
  ['pacman', 'sudo pacman -S --needed '],
  ['aur', 'yay -S --needed '],
  ['flatpak', 'flatpak install flathub '],
  ['brew', 'brew install '],
  ['cask', 'brew install --cask '],
  ['nix', 'NIXPKGS_ALLOW_UNFREE=1 nix profile install --impure '],
  ['snap', 'sudo snap install ']
]
const REMOTE = 'flatpak remote-add --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo'
// Con qué instalar en Linux. Lo que no esté ahí cae al gestor de la distro y después a Flatpak
const SRC = {
  native: { n: 'La distro' },
  flatpak: { n: 'Flatpak' },
  snap: {
    n: 'Snap',
    pre: {
      arch: 'yay -S --needed snapd && sudo systemctl enable --now snapd.socket',
      fedora: 'sudo dnf install snapd && sudo ln -s /var/lib/snapd/snap /snap',
      debian: 'sudo apt install snapd',
      mint: 'sudo mv /etc/apt/preferences.d/nosnap.pref /etc/apt/nosnap.pref.bak && sudo apt update && sudo apt install snapd',
      suse: '# Snap en openSUSE: sigue https://snapcraft.io/docs/installing-snap-on-opensuse'
    }
  },
  nix: { n: 'Nix', pre: 'sh <(curl -L https://nixos.org/nix/install) --daemon' }
}
const ST = { k: 'Disponible', p: 'A medias', x: 'No disponible', r: 'Por revisar' },
  SG = { k: '_k', p: '_p', x: '_off', r: '_r' }
const KIND = { gui: 'Gráfica', cli: 'Terminal', both: 'Gráfica y terminal' },
  SIZE = { L: 'Ligera', M: 'Media', P: 'Pesada' },
  BY = { az: 'Nombre', c: 'Categoría', p: 'Peso' }
const LIC = { foss: 'FOSS', freemium: 'Freemium', premium: 'Premium' },
  LG = { foss: '_foss', freemium: '_free', premium: '_paid' }
const LX = Object.keys(SYS).filter((k) => SYS[k].lx),
  DARK = ['kudu', 'zed', 'm-chess-com']

export { SEC, SYS, MGR, REMOTE, SRC, ST, SG, KIND, SIZE, BY, LIC, LG, LX, DARK }
