# Simple Invoice App Development

## Requirements

* Node.js 20+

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

```sh
ncu --upgrade
``` 

If, ncu is not installed, run:

```sh
npm install -g npm-check-updates
```

**Note!** You need to install again after upgrading the dependencies.

## Configure application

Create a `.env` file with the following content:

```properties
VITE_CSRF_TOKEN=<token>
```

`<token>` should contain the same as `CSRF_TOKEN` in Simple Invoice Server.

**Note!** Ensure that the server allows traffic from `http://localhost:5173`. See `ALLOW_HOSTS`
in [Simple Invoice Server](https://github.com/tor-jorgen/simpleinvoice-server#developingdebugging-the-backend) for more
information.

## Run application

**Note!** You need to start the backend first.
See [Simple Invoice Server](https://github.com/tor-jorgen/simpleinvoice-server#developingdebugging-the-backend) for more
information.

Run the following command from the root folder of the project:

`````shell
npm run dev
`````

This will start up the application at `http://localhost:5173` in your default browser.

Sometimes the application does not pick up changes. Then you can try to run the following command first:

```sh
rm -rf node_modules/.vite
```

## Lint code

Run the following scrip to lint the code:

```shell
npm run lint
```

## Lint Github workflows

Run the following scrip to lint the Github workflows:

```shell
npm run lint:actions
```

## Check image vulnerabilities

Run the following script to check the image for vulnerabilities:

```shell
./trivy.sh
```

# Docker Image

The `Dockerfile` provided is used when running the Simple Invoice App from the server project. The image will then be
automatically built.
