// Pickle & Pulley Hire sample invoice. Fictional company and customer.
// Build: typst compile --input number=INV-77810 invoice.typ out.pdf
#let number = sys.inputs.at("number", default: "INV-77810")
#let sub = sys.inputs.at("subtotal", default: "766.00")
#let vat = sys.inputs.at("vat", default: "153.20")
#let total = sys.inputs.at("total", default: "919.20")

#set page(paper: "a4", margin: (x: 2cm, y: 1.8cm))
#set text(font: "Helvetica Neue", size: 10pt)

#grid(columns: (1fr, 1fr),
  [#text(size: 20pt, weight: "bold")[Pickle & Pulley Hire] \
   Unit 4, Wetherby Road Trading Estate \
   Harrogate HG2 7XX \
   VAT registration GB 123 4567 89],
  align(right)[#text(size: 16pt, weight: "bold")[INVOICE] \
   Invoice number: #number \
   Invoice date: 16 June 2026 \
   Payment due: 14 July 2026])

#v(1cm)
#grid(columns: (1fr, 1fr),
  [*Bill to* \ Northgate Events Ltd \ 12 Calder Street \ Leeds LS3 1AB],
  [*Booking reference:* PPH-20931 \ *Depot:* Harrogate \
   *Hire period:* 12 to 14 June 2026 \ *Customer order:* NE-2291])

#v(1cm)
#table(columns: (1fr, auto, auto, auto), stroke: 0.5pt + gray,
  inset: 6pt, align: (left, right, right, right),
  table.header([*Description*], [*Qty*], [*Unit price*], [*Amount*]),
  [Marquee 6 m x 12 m, 3-day hire], [3], [145.00], [435.00],
  [Staging deck 2.4 m x 1.2 m, 3-day hire], [8], [22.00], [176.00],
  [Generator 6 kVA, 3-day hire], [1], [95.00], [95.00],
  [Delivery and collection, Harrogate depot], [1], [60.00], [60.00])

#v(0.5cm)
#align(right)[#table(columns: (auto, auto), stroke: none, inset: 4pt,
  align: (left, right),
  [Subtotal (GBP)], [#sub],
  [VAT at 20%], [#vat],
  table.hline(),
  [*Total due (GBP)*], [*#total*])]

#v(1cm)
#text(size: 9pt)[Pay by bank transfer to Pickle & Pulley Hire, sort code
20-00-00, account 12345678, quoting #number. Hire is subject to our terms
of hire. Damage and late return charges are invoiced separately.]
