# Hardware Key Radar

The toolbar icon shows whether the site you are on supports a YubiKey.
Click it for details and a link to setup instructions.

## Icon colors

- Green: the site supports YubiKey.
- Yellow: the site has passkeys, so a key will probably work.
- Gray: the site is not in the database of sites that support keys.

## Installation

**Chrome, Edge, Brave, Yandex Browser**
1. Unzip the archive into a folder you won't delete.
2. Open `chrome://extensions` and turn on "Developer mode".
3. Click "Load unpacked" and choose the `key-radar` folder.

**Firefox**
1. Open `about:debugging#/runtime/this-firefox`.
2. Click "Load Temporary Add-on" and choose `manifest.json`.

Firefox needs its own `manifest.json`, so use the Firefox archive.

Firefox removes temporary add-ons when it restarts. To install it permanently, get the
archive signed at https://addons.mozilla.org/developers/ (free, choose "On your own").

## Privacy

In Chrome the browser itself matches sites against the extension's rules: the extension does not
see your browsing and learns a tab's address only when you click its icon. In Firefox it checks
addresses against a database on your computer. Addresses are never sent anywhere.
Once a week the extension downloads a fresh database from 2fa.directory.

## Data

- 2FA Directory, https://2fa.directory/, by 2factorauth, MIT.
- Passkeys Directory, https://passkeys.2fa.directory/, by 2factorauth, CC BY 4.0. Data shortened and merged.

## 2FA Directory data license

# 2021-
### The MIT License (MIT)

Copyright © 2021 [2factorauth](https://github.com/2factorauth) and Contributors.

Permission is hereby granted, free of charge, to any person
obtaining a copy of this software and associated documentation
files (the “Software”), to deal in the Software without
restriction, including without limitation the rights to use,
copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the
Software is furnished to do so, subject to the following
conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES
OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT
HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR
OTHER DEALINGS IN THE SOFTWARE.


# 2014-2020
The MIT License (MIT)

Copyright (c) 2014-2020 Josh Davis

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
the Software, and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
