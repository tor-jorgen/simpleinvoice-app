# Simple Invoice App

The Simple Invoice App is a web application for managing invoices.

Simple Invoice currently runs on a local computer and only supports a single user. However, both the app and the server
run in Docker containers, so it is possible to run them on a server (e.g. in the cloud). Anyway, that requires some more
work, and support for that will hopefully be added in the future.

It is built with React and Vite. It uses the API provided
by [Simple Invoice Server](https://github.com/tor-jorgen/simpleinvoice-server).

The project started as [SimpleInvoice](https://github.com/tor-jorgen/simpleinvoice) - a simple command line tool.

<figure>
  <img src="images/simple-invoice.png" width="800" alt="Simple Invoice">
  <figcaption>Screenshot from the Generate Invoices page in Simple Invoice App</figcaption>
</figure>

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
at [Simple Invoice Server](https://github.com/tor-jorgen/simpleinvoice-server) for information on how to run Simple
Invoice.

No configuration is needed on the App side.

## Licence

[![License: GNU GPL v3.0](https://img.shields.io/badge/License-GNU%20GPL%20v3.0-brightgreen.svg)](https://choosealicense.com/licenses/gpl-3.0/)

## Fonts & icons

The following fonts and icons are being used in the application:

* https://fonts.googleapis.com
* www.svgrepo.com

[RealFaviconGenerator](https://realfavicongenerator.net/) was used to generate the favicons.

## Development

See [Simple Invoice App Development](src/README.md)

## Contact

[dev@johannessenweb.com](mailto:dev@johannessenweb.com)
