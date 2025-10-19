# Simple Invoice App

The Simple Invoice App is a web application for managing invoices.

It is built with React and Vite. It uses the API provided
by [Simple Invoice Server](https://github.com/tor-jorgen/simpleinvoice-server).

Simple Invoice currently runs on a local computer and only supports a single user. However, both the app and the server
run in Docker containers, so it is possible to run them on a server (e.g. in the cloud). Anyway, that requires some more
work, and support for that will hopefully be added in the future.

The project started as [SimpleInvoice](https://github.com/tor-jorgen/simpleinvoice) - a simple command line tool.

## Features

* Register households
* Register products
* Register invoices
* Generate and send invoices by email to households

The following languages are currently supported:

* English
* Norwegian (bokmål)

## Run application

Simple Invoice is started from the server. Have a look
at [Simple Invoice Server](https://github.com/tor-jorgen/simpleinvoice-server) for information about how to run Simple
Invoice.

No configuration is needed on the App side.

## Development

### Requirements

* Node.js 20+

### Install required software

This document assumes that Windows Subsystem for Linux (WSL) with Ubuntu is used to run the application on Windows.

Go to the Ubuntu terminal and run the following commands to install Node Version Manager (NVM) and the latest LTS (Long
Time Support) version of Node.js (with NPM):

```sh
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/master/install.sh | bash
source ~/.nvm/nvm.sh
nvm install --lts
nvm use --lts
```

### Install dependencies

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

### Configure application

Create a `.env` file with the following content:

```properties
VITE_CSRF_TOKEN=<token>
```

`<token>` should contain the same as `CSRF_TOKEN` in Simple Invoice Server.

**Note!** Ensure that the server allows traffic from `http://localhost:5173`. See `ALLOW_HOSTS`
in [Simple Invoice Server](https://github.com/tor-jorgen/simpleinvoice-server#developingdebugging-the-backend) for more
information.

### Run application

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

## Docker Image

The `Dockerfile` provided is used when running the Simple Invoice App from the server project. The image will then be
automatically built.

## Fonts & icons

The following fonts and icons are being used in the application:

* https://fonts.googleapis.com
* www.svgrepo.com

