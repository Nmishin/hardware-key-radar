# Hardware Key Radar

The toolbar icon shows whether the site you are on supports hardware security keys such as YubiKey.
Click it for details and a link to setup instructions.

## Icon colors

- Green: the site supports hardware security keys.
- Yellow: the site has passkeys, so a key will probably work.
- Gray: the site is not in the database of sites that support keys.

## Installation

**Chrome, Edge, Brave, Yandex Browser**
1. Unzip the archive into a folder you won't delete.
2. Open `chrome://extensions` and turn on "Developer mode".
3. Click "Load unpacked" and choose the unzipped folder.

## Privacy

**Chrome:** the extension gives the browser a list of supported sites, and the browser changes
the icon by itself. The extension can't see which sites you visit. It learns the address of the
current tab only when you click the icon.

The addresses of sites you visit are never sent anywhere. About once a week the
extension downloads a fresh copy of the whole database from 2fa.directory.

## Data

The site database comes from [2FA Directory](https://2fa.directory/) (MIT) and
[Passkeys Directory](https://passkeys.2fa.directory/) (CC BY 4.0), both by
[2factorauth](https://github.com/2factorauth). See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## License

The extension's code is released under the [MIT License](LICENSE). The site database has its own
licenses, see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

This project is not affiliated with or endorsed by Yubico. YubiKey is a trademark of Yubico.
