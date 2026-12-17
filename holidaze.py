"""Seasonal additions to the existing monthly promotions page and booking flow."""
import json
from pathlib import Path
from html import escape

LOUNGES = ("201102","201104","201319","203321","203322")


def locations(places, url, call=False):
    selected = [p for p in places if p['meevo'] in LOUNGES]
    assert len(selected) == len(LOUNGES)
    links = []
    for p in selected:
        dest = "tel:+1" + p['tel'] if call else url(p)
        label = p['phone'] if call else "Book online →"
        links.append(f'<a href="{escape(dest)}"><strong>{escape(p["label"])}</strong><span>{label}</span></a>')
    return '<div class="hz-places">' + ''.join(links) + '</div>'


def calendar(places, url):
    offers = json.loads((Path(__file__).parent / "content/holidaze-2026.json").read_text())
    assert [o[0] for o in offers] == list(range(12,24))
    cards = []
    for day, title, detail, _ in offers:
        action = ('<a href="#holidaze-calls">Call a lounge →</a>' if day == 20
                  else '<a data-hz-book href="book.html#holidaze-lounges">Book now →</a>')
        cards.append(f'''<div class="hz-offer" id="dec-{day}" data-day="{day}">
        <time datetime="2026-12-{day}">Dec {day}</time>
        <div><h3>{escape(title)}</h3><p>{escape(detail)}</p></div>{action}</div>''')
    return f'''
<section id="holidaze" hidden aria-label="Holiday offers"><div class="wrap">
  <div class="hz-top">
    <div><h1>12 Days of <span class="brush">Holidaze</span></h1>
    <p>December 12–23 · A new offer each day.</p>
    <a class="btn btn--solid" id="hz-main" data-hz-book href="book.html#holidaze-lounges">Book now →</a></div>
    <div class="hz-photo"><img src="assets/img/guests-drinks.webp" fetchpriority="high" alt="Two guests sharing drinks at ThrIVe"></div>
  </div>
  <div id="hz-schedule">{''.join(cards)}</div>
  <details id="hz-past"><summary>View past offers</summary></details>
  <p class="hz-terms">Each special is available only on its listed date, Central time. Please confirm availability with your lounge.</p>
  <div id="holidaze-calls"><h2>Call a participating lounge</h2>{locations(places,url,True)}</div>
</div></section>'''


def booking(places, url):
    return f'''<section class="wrap" id="holidaze-lounges" hidden>
    <h2>Book a Holidaze visit</h2><p>Choose your lounge and check the offer date before you book. Mention Holidaze at check-in. For the December 20 gift card offer, <a href="promotions.html#holidaze-calls">call your lounge</a>.</p>
    {locations(places,url)}</section>'''
