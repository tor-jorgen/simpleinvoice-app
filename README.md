# Simple Invoice App

The Simple Invoice App is a web application for managing invoices.

It is built with React and Vite. It uses the API provided
by  [Simple Invoice Server](https://github.com/tor-jorgen/simpleinvoice-server).

It started as [SimpleInvoice](https://github.com/tor-jorgen/simpleinvoice) - a simple command line tool.

## Features

* Register households
* Register products
* Register invoices
* Generate and send invoices by email for households

The following languages are currently supported:

* English
* Norwegian (bokmål)

## Run application

The complete Simple Invoice system is run from the server. Have a look at the server for information about how to run
how to run Simple Invoice.

## Development

### Requirements

* Node.js 20+

## Install required software

This document assumes that Windows Subsystem for Linux (WSL) with Ubuntu is used to run the application on Windows.

Go to the Ubuntu terminal and run the following commands to install Node Version Manager (NVM) and Node.js 22 (with
NPM):

```sh
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/master/install.sh | bash
source ~/.nvm/nvm.sh
nvm install 22
nvm use 22
```

### Install dependencies

Run the following command to install the required dependencies from the root folder of the project:

```sh
npm install

``` 

### Run application

Run the following command from the root folder of the project:

`````shell
npm run dev
`````

This will start up the application at `http://localhost:5173` in your default browser.

**Note!** You also need to run the backend.
See [Simple Invoice Server](https://github.com/tor-jorgen/simpleinvoice-server) for more information.

Sometimes the application does not pick up changes. Then you can try to run the following command first:

```sh
rm -rf node_modules/.vite
```

## Docker Image

The `Dockerfile` provided is used when running the SimpleInvoice system from the server. The image will be then be
automatically built.

## Fonts & icons

The following fonts and icons are being used in the application:

* https://fonts.googleapis.com
