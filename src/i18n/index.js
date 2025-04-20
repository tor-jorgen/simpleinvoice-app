import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      appTitle: 'Simple Invoice Management System',
      theme: {
        darkMode: 'Dark Mode',
        settings: 'Settings'
      },
      navigation: {
        back: 'Back',
        home: 'Home'
      },
      buttons: {
        registerPersons: 'Register Persons',
        registerProducts: 'Register Products',
        registerInvoices: 'Register Invoices',
        addInvoice: 'Add Invoice',
        updateInvoice: 'Update Invoice',
        cancel: 'Cancel',
        save: 'Save Changes'
      },
      settings: {
        title: 'Settings',
        theme: 'Theme',
        invoiceSettings: 'Invoice Settings',
        defaultDueDays: 'Default Due Days',
        defaultDueDaysHelp: 'Number of days until invoice is due by default',
        lastInvoiceNumber: 'Last Invoice Number',
        lastInvoiceNumberHelp: 'Last used invoice number'
      },
      invoices: {
        title: 'Manage Invoices',
        newInvoice: 'Register New Invoice',
        editInvoice: 'Edit Invoice',
        invoiceNo: 'Invoice No',
        person: 'Person',
        generatedTime: 'Generated Time',
        dueDate: 'Due Date',
        products: 'Products',
        total: 'Total',
        actions: 'Actions',
        quantity: 'Quantity',
        deleteConfirm: 'Are you sure you want to delete this invoice?'
      },
      currency: {
        symbol: '$'
      }
    }
  },
  nl: {
    translation: {
      appTitle: 'Eenvoudig Factuurbeheer Systeem',
      theme: {
        darkMode: 'Donkere Modus',
        settings: 'Instellingen'
      },
      navigation: {
        back: 'Terug',
        home: 'Home'
      },
      buttons: {
        registerPersons: 'Personen Registreren',
        registerProducts: 'Producten Registreren',
        registerInvoices: 'Facturen Registreren',
        addInvoice: 'Factuur Toevoegen',
        updateInvoice: 'Factuur Bijwerken',
        cancel: 'Annuleren',
        save: 'Wijzigingen Opslaan'
      },
      settings: {
        title: 'Instellingen',
        theme: 'Thema',
        invoiceSettings: 'Factuur Instellingen',
        defaultDueDays: 'Standaard Vervaldagen',
        defaultDueDaysHelp: 'Aantal dagen tot de factuur standaard vervalt',
        lastInvoiceNumber: 'Laatste Factuurnummer',
        lastInvoiceNumberHelp: 'Laatst gebruikte factuurnummer'
      },
      invoices: {
        title: 'Facturen Beheren',
        newInvoice: 'Nieuwe Factuur Registreren',
        editInvoice: 'Factuur Bewerken',
        invoiceNo: 'Factuurnr',
        person: 'Persoon',
        generatedTime: 'Aanmaaktijd',
        dueDate: 'Vervaldatum',
        products: 'Producten',
        total: 'Totaal',
        actions: 'Acties',
        quantity: 'Aantal',
        deleteConfirm: 'Weet u zeker dat u deze factuur wilt verwijderen?'
      },
      currency: {
        symbol: '€'
      }
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: localStorage.getItem('language') || 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
