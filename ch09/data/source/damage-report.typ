// Pickle & Pulley Hire damage report form, filled in by hand (simulated
// with a handwriting-style font). Fictional. Build to PNG:
//   typst compile --format png --ppi 130 damage-report.typ out.png
#let hand(body) = text(font: "Bradley Hand", size: 13pt,
  fill: rgb("#1a2a6c"), body)
#let tick(on) = box(width: 9pt, height: 9pt, stroke: 0.7pt,
  inset: 0pt, align(center + horizon, if on { hand[X] }))
#let field(label, value, w: 1fr) = box(width: w)[
  #text(size: 7.5pt, fill: gray)[#label] \
  #box(width: 100%, height: 20pt, stroke: (bottom: 0.4pt + gray),
    inset: (left: 3pt), align(bottom, hand(value)))]

#set page(paper: "a4", margin: (x: 1.8cm, y: 1.6cm))
#set text(font: "Helvetica Neue", size: 10pt)

#grid(columns: (1fr, auto),
  [#text(size: 16pt, weight: "bold")[Pickle & Pulley Hire] \
   #text(size: 12pt)[Equipment return: damage report]],
  align(right)[Form PPH-DR1 \ Report no. #hand[DR-4417]])
#line(length: 100%)
#v(0.4cm)

#grid(columns: (1fr, 1fr, 1fr), column-gutter: 10pt, row-gutter: 14pt,
  field("Booking reference", [PPH-20931]),
  field("Depot", [Harrogate]),
  field("Date returned", [15/06/26]),
  field("Customer", [Northgate Events]),
  field("Item", [Marquee 6x12, side wall]),
  field("Asset tag", [MQ-0417]))

#v(0.5cm)
*Type of damage* (tick all that apply)
#v(2pt)
#grid(columns: (1fr, 1fr, 1fr, 1fr), row-gutter: 6pt,
  [#tick(true) Tear / hole], [#tick(false) Missing parts],
  [#tick(true) Bent or broken], [#tick(false) Stains / water])

#v(0.5cm)
*Condition at return*
#v(2pt)
#rect(width: 100%, height: 3.6cm, stroke: 0.5pt + gray, inset: 8pt)[
  #hand[Tear approx 40 cm in side wall panel, next to zip. Two leg
  poles bent (corner uprights). Panel was clean on dispatch per
  checklist. Customer says wind on Sat night.]]

#v(0.4cm)
#grid(columns: (1.2fr, 1fr), column-gutter: 14pt,
  [*Sketch of damage* \ #v(2pt)
   #rect(width: 100%, height: 4cm, stroke: 0.5pt + gray)[
     #place(top + left, dx: 20pt, dy: 18pt,
       rect(width: 7cm, height: 2.6cm, stroke: 0.8pt + rgb("#1a2a6c")))
     #place(top + left, dx: 80pt, dy: 18pt,
       polygon(stroke: 1pt + rgb("#b00020"), (0pt, 0pt), (6pt, 14pt),
         (-2pt, 26pt), (8pt, 40pt), (0pt, 54pt), (5pt, 70pt)))
     #place(top + left, dx: 100pt, dy: 40pt)[#hand[tear 40cm]]
     #place(bottom + left, dx: 20pt, dy: -8pt)[#hand[side wall, zip end]]]],
  [*Charges*
   #v(4pt)
   #field("Estimated repair", [#strike[£90.00] £120.00])
   #v(6pt)
   #field("Replacement poles (2)", [£0.00 (repair)])
   #v(6pt)
   #field("Photos taken", [Yes, 4])])

#v(0.6cm)
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 10pt,
  field("Inspected by", [J.W.]),
  field("Customer signature", [#text(size: 18pt)[#hand[N. Hartley]]]),
  field("Customer present", [Yes]))
