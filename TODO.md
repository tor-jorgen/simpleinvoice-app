# TODO

1. ~~Add sorting to columns~~
2. ~~Remove Register Persons~~
3. ~~Fail if wrong id on PUT /settings~~
4. ~~Possible to show a localized text for constants in dropdown lists~~
5. ~~Show a list of unpaid invoices on front page?~~
6. ~~Add users~~
7. ~~Handle offline server the same way in all places~~
8. ~~Possible to search in dropdown lists for household and products in invoices~~
9. ~~Jump to "First name" when "ADD PERSON" is clicked in Register Households~~
10. ~~Should not be possible to delete invoices~~
11. ~~Address 2 does not work~~
12. ~~Possible to create groups of households~~
13. ~~Possible to filter on households (including one or more groups) when generating invoices~~
14. ~~Possible to select and filter on tags when registering an invoice~~
15. ~~Possible to filter on tags when looking at open invoices~~
16. ~~Fix internationalization in all pages~~
17. ~~Create custom hooks for each api (GET only)?~~
18. ~~How to reload changed settings into settings provider~~
19. ~~Use settings provider in Settings?~~
20. ~~Highlight the chosen menu item in the sidebar~~
21. ~~Center the pages (this has something to do with the sidebar taking up place to the right of the sidebar)~~
22. ~~Fix collapsing of sidebar (maybe the logo is too big?)~~
23. ~~The total always shows 0 on the Register Invoice page~~
24. ~~Show the invoice total in the Generate Invoices page~~
25. ~~Add enabled/disabled toggle to filter~~
26. ~~Add and strip blanks when converting from/to JSON~~
27. Show ids in URL / Possible to open object by ID
    1. ~~If you click edit in Open Invoices, you get the ID in the URL, but object is not edited in Register Invoices
       page~~
28. ~~Possible to show all items when page initially was loaded with a limited set of items~~
29. ~~Update OpenInvoices.tsx~~
30. ~~Fix date formats. It is OK in GenerateInvoice.tsx~~
31. ~~Fix decimal formats (should use , in Norway)~~
32. ~~Show spinner when importing households~~
33. ~~Move from Maintenance.tsx to api~~
34. ~~Show more precise error message when deletion fails because of foreign key constraint~~
35. How to handle products that change their price? Old invoices should not be changed.
36. Add tax and currency to invoice pages
37. ~~Align invoice total with invoice line total~~
38. ~~Replace react-scripts because of vulnerabilities~~
39. ~~Set currency~~
40. ~~Set tax and total price~~
41. ~~Make it clear when a limited number of items are shown~~
42. ~~Do not run Docker container as root~~
43. ~~Translate to TypeScript~~
    1. ~~Remove `.propTypes`~~
44. ~~Do not show "Invoice No 0" in "Register Invoices". Show blank instead~~
45. ~~"Register Invoices" goes blank when server is unavailable~~
46. Start "Register Invoice" with a blank invoice line, as in "Generate Invoices"
47. ~~Pagination does not work~~
48. Update pagination so that it fetches items from the backend. Now, all (possibly only active) items are fetched at
    once. Also stop pagination after the last item. Now, it just continues, and shows blank pages after the last page.
    We also have to take filtering into account
49. Download the invoice with the name of the PDF document instead of the default name (UUID)
50. Possible to send the invoice by email in "Register Invoices"
51. Should only be possible to select status "Created" for a new invoice
