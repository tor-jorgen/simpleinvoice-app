# Simple Invoice App Development

## Requirements

- Node.js 20+

## Install required software

This document assumes that Windows Subsystem for Linux (WSL) with Ubuntu is used to run the application on Windows.

Go to the Ubuntu terminal and run the following commands to install Node Version Manager (NVM) and the latest LTS (Long
Time Support) version of Node.js (with NPM):

```sh
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/master/install.sh | bash
source ~/.nvm/nvm.sh
nvm install --lts
nvm use --lts
```

## Install dependencies

Run the following command to install the required dependencies from the root folder of the project:

```sh
npm install
```

To upgrade all the dependencies, you can run:

1. Delete "old" files:
    ```sh
    rm -rf node_modules package-lock.json
    ```
2. Upgrade minor versions:
    ```sh
    ncu --upgrade --target minor
    ```
3. Install changes:
    ```sh
    npm install
    ```
4. Try to upgrade major versions:
    ```sh
    ncu --upgrade
    npm install
    ```
5. If that did not work, try to upgrade one group of packages at a time, e.g. all `@mui` packages
6. If you get vulnerabilities, run:
    ```sh
    npm audit fix
    ```

If, ncu is not installed, run:

````sh
npm install -g npm-check-updates

**Note!** You need to install again after upgrading the dependencies.

## Configure application

**Note!** Ensure that the server allows traffic from `http://localhost:5173`. See `ALLOW_HOSTS`
in [Simple Invoice Server](https://github.com/tor-jorgen/simpleinvoice-server#developingdebugging-the-backend) for more
information.

## Run application

**Note!** You need to start the backend first.
See [Simple Invoice Server](https://github.com/tor-jorgen/simpleinvoice-server#developingdebugging-the-backend) for more
information.

Run the following command from the root folder of the project:

```shell
npm run dev
````

This will start up the application at `http://localhost:5173` in your default browser.

Sometimes the application does not pick up changes. Then you can try to run the following command first:

```sh
rm -rf node_modules/.vite
```

### Debug application

Do the following to debug the application in Intellij:

1. Run application (see above)
2. Create a Javascript Debug configuration with the following properties:
    1. URL: http://localhost:5173/
    2. Browser Chrome
3. Debug the configuration

**Note!** Chrome is the only supported browser for debugging, so it must be installed if it is not already (Chromium
does not work)

## Lint code

Run the following scrip to lint code and GitHub workflows:

```shell
npm run qa
```

## Check image vulnerabilities

Run the following script to check the image for vulnerabilities:

```shell
./trivy.sh
```

# Docker Image

The `Dockerfile` provided is used when running the Simple Invoice App from the server project. The image will then be
automatically built.

# Notes

## Setting focus on an input element

Use `autoFocus` to set focus when the page is initially loaded (after the component has been mounted). After that, use a
ref to set focus. Using a ref initially is not a good idea, as we don't know when the component is available for setting
focus.

## Decimal numbers

You loose precision if you represent a decimal number as a `number`. Therefor `Decimal` is used instead. When
transferring the number with JSON, it is better to use a string representation of the number, otherwise you might lose
precision again.
