/* ──────────────────────────────────────────────────────────────────────────
   Shared job-posting form logic — used by both job-post.html and
   trader-home.html. Keep the two pages in sync by editing only this file.

   Expects this markup to exist in the DOM: #address-input, #area-input,
   #lat-input, #lng-input, #price-suggestion, #suggestion-amount,
   .load-option buttons, #price-input, #price-wrapper, #price-error, #btn-post.

   initAutocomplete is the Google Maps `callback`. After a successful post it
   calls window.onJobPosted(job) if defined, else navigates to trader-home.
   ────────────────────────────────────────────────────────────────────────── */

/* ── Area price lookup ── */
const AREA_PRICES = [
  { keywords: ['marabastad', 'belle ombre'],                              area: 'Marabastad / Belle Ombre',        price: 150  },
  { keywords: ['bloed', 'pretoria bloed'],                                area: 'Pretoria Bloed',                  price: 150  },
  { keywords: ['arcadia', 'sunnyside'],                                   area: 'Arcadia / Sunnyside',             price: 200  },
  { keywords: ['bosman'],                                                  area: 'Bosman',                          price: 150  },
  { keywords: ['pretoria west'],                                           area: 'Pretoria West',                   price: 100  },
  { keywords: ['centurion', 'lyttelton', 'irene', 'hennopspark'],         area: 'Centurion',                       price: 500  },
  { keywords: ['sangiro'],                                                 area: 'Sangiro',                         price: 700  },
  { keywords: ['gomora', 'hercules', 'danville'],                         area: 'Gomora / Hercules / Danville',    price: 300  },
  { keywords: ['atteridgeville', 'mshongoville', 'laudium', 'sutherland'],area: 'Atteridgeville / Laudium',        price: 400  },
  { keywords: ['mamelodi', 'nellmapius', 'pretoria east', 'silverton'],   area: 'Mamelodi / Pretoria East',        price: 600  },
  { keywords: ['garankuwa', 'ga-rankuwa', 'kgabalatsane', 'hebron', 'erasmus'], area: 'Garankuwa / Kgabalatsane', price: 600  },
  { keywords: ['winterveld', 'mabopane'],                                 area: 'Winterveld / Mabopane',           price: 650  },
  { keywords: ['soshanguve'],                                              area: 'Soshanguve',                      price: 600  },
  { keywords: ['pretoria north', 'roslyn', 'wonderpark'],                 area: 'Pretoria North / Roslyn',         price: 400  },
  { keywords: ['olievenhoutbosch'],                                        area: 'Olievenhoutbosch',                price: 600  },
  { keywords: ['moatla'],                                                  area: 'Moatla',                          price: 800  },
  { keywords: ['mogogela', 'stink water', 'stinkwater'],                  area: 'Mogogela / Stinkwater',           price: 700  },
  { keywords: ['cullinan'],                                                area: 'Cullinan',                        price: 750  },
  { keywords: ['rosslyn'],                                                 area: 'Rosslyn',                         price: 400  },
  { keywords: ['thembisa', 'swazini', 'kaalfontein'],                     area: 'Thembisa / Kaalfontein',          price: 700  },
  { keywords: ['diepsloot'],                                               area: 'Diepsloot',                       price: 700  },
  { keywords: ['hammanskraal'],                                            area: 'Hammanskraal',                    price: 650  },
  { keywords: ['dan house'],                                               area: 'Dan House',                       price: 700  },
  { keywords: ['letlhabile'],                                              area: 'Letlhabile',                      price: 800  },
  { keywords: ['brits'],                                                   area: 'Brits',                           price: 700  },
  { keywords: ['maboloka'],                                                area: 'Maboloka',                        price: 900  },
  { keywords: ['klipgat'],                                                 area: 'Klipgat',                         price: 700  },
  { keywords: ['cosmo city', 'cosmo'],                                     area: 'Cosmo City',                      price: 800  },
  { keywords: ['rustenburg', 'marikana', 'mogaswe', 'thabane'],           area: 'Rustenburg',                      price: 1650 },
  { keywords: ['bronkhorstspruit'],                                        area: 'Bronkhorstspruit',                price: 1000 },
  { keywords: ['moloto'],                                                  area: 'Moloto',                          price: 1000 },
  { keywords: ['mmakaunyane'],                                             area: 'Mmakaunyane',                     price: 700  },
  { keywords: ['krugersdorp'],                                             area: 'Krugersdorp',                     price: 1000 },
  { keywords: ['nkangala'],                                                area: 'Nkangala',                        price: 1100 },
  { keywords: ['kwa mhlanga', 'kwamhlanga'],                               area: 'Kwa Mhlanga',                     price: 1200 },
  { keywords: ['marble hall'],                                             area: 'Marble Hall',                     price: 1500 },
  { keywords: ['phake', 'pankop'],                                         area: 'Phake / Pankop',                  price: 1200 },
  { keywords: ['kwaggafontein'],                                           area: 'Kwaggafontein',                   price: 1500 },
  { keywords: ['johannesburg', 'joburg', 'jozi', 'sandton', 'randburg'],  area: 'Johannesburg',                    price: 1200 },
  { keywords: ['midrand'],                                                  area: 'Midrand',                         price: 600  },
  { keywords: ['benoni', 'boksburg'],                                      area: 'Benoni / Boksburg',               price: 1500 },
  { keywords: ['springs', 'brakpan', 'nigel'],                            area: 'Springs / Brakpan / Nigel',       price: 1500 },
  { keywords: ['honeydew'],                                                area: 'Honeydew',                        price: 850  },
  { keywords: ['bakgati'],                                                 area: 'Bakgati',                         price: 1200 },
  { keywords: ['sefriskal', 'bela-bela', 'bela bela', 'warmbaths'],       area: 'Bela-Bela',                       price: 1500 },
  { keywords: ['modimolle', 'nylstroom'],                                  area: 'Modimolle',                       price: 1900 },
  { keywords: ['polokwane', 'pietersburg'],                                area: 'Polokwane',                       price: 4000 },
  { keywords: ['naboom', 'naboomspruit', 'mookgophong'],                  area: 'Naboomspruit',                    price: 3000 },
  { keywords: ['maobane'],                                                  area: 'Maobane',                         price: 700  },
];

function detectAreaAndPrice(formattedAddress, components) {
  const search = [
    formattedAddress,
    ...(components || []).map(c => c.long_name)
  ].join(' ').toLowerCase();

  console.log('Area search text:', search);
  for (const entry of AREA_PRICES) {
    for (const kw of entry.keywords) {
      if (search.includes(kw)) {
        console.log(`Matched "${kw}" → ${entry.area} R${entry.price}`);
        return entry;
      }
    }
  }
  console.log('No area matched');
  return null;
}

// When no keyword matches, pull a real town/suburb name out of the Google
// Places address_components rather than falling back to a generic 'Other'.
function extractPlaceName(components) {
  const preferredTypes = ['sublocality_level_1', 'sublocality', 'locality', 'administrative_area_level_2'];
  for (const type of preferredTypes) {
    const comp = (components || []).find(c => (c.types || []).includes(type));
    if (comp) {
      console.log(`Fallback area from ${type}: ${comp.long_name}`);
      return comp.long_name;
    }
  }
  return null;
}

/* ── Load size ── */
let selectedLoadSize = null;
let suggestedPrice   = null;

function selectLoadSize(size) {
  selectedLoadSize = size;
  document.querySelectorAll('.load-option').forEach(b => b.classList.remove('selected'));
  document.querySelector(`.load-option[data-size="${size}"]`).classList.add('selected');
}

/* ── Google Places Autocomplete (classic widget) ── */
// Called as the Google Maps script callback once the library is ready
function initAutocomplete() {
  const input = document.getElementById('address-input');

  const ac = new google.maps.places.Autocomplete(input, {
    componentRestrictions: { country: 'za' },
    fields: ['formatted_address', 'geometry', 'address_components']
  });

  ac.addListener('place_changed', () => {
    const place = ac.getPlace();
    console.log('Place selected:', place.formatted_address);
    console.log('Address components:', place.address_components);

    if (!place.formatted_address) { console.warn('No address returned'); return; }

    if (place.geometry) {
      const lat = place.geometry.location.lat();
      const lng = place.geometry.location.lng();
      document.getElementById('lat-input').value = lat;
      document.getElementById('lng-input').value = lng;
      console.log('Coords:', lat, lng);
    }

    const match = detectAreaAndPrice(place.formatted_address, place.address_components);
    console.log('Area match:', match);

    if (match) {
      suggestedPrice = match.price;
      document.getElementById('area-input').value               = match.area;
      document.getElementById('suggestion-amount').textContent  = `R${match.price.toLocaleString()}`;
      document.getElementById('price-suggestion').style.display = '';
      document.getElementById('price-input').value              = match.price;
    } else {
      suggestedPrice = null;
      const placeName = extractPlaceName(place.address_components);
      document.getElementById('area-input').value               = placeName || 'Other';
      document.getElementById('price-suggestion').style.display = 'none';
      document.getElementById('price-input').value              = '';
      document.getElementById('price-input').placeholder        = 'Enter your price';
    }
  });

  console.log('Autocomplete ready');
}

document.getElementById('price-input').addEventListener('input', () => {
  document.getElementById('price-error').style.display = 'none';
  document.getElementById('price-wrapper').classList.remove('error');
});

/* ── Post job ── */
async function postJob() {
  const address = document.getElementById('address-input').value.trim();
  const area    = document.getElementById('area-input').value  || 'Other';
  const latRaw  = document.getElementById('lat-input').value;
  const lngRaw  = document.getElementById('lng-input').value;

  console.log('postJob:', { address, area, selectedLoadSize, lat: latRaw, lng: lngRaw });

  if (!address) {
    const el = document.getElementById('address-input');
    el.classList.add('error');
    el.focus();
    setTimeout(() => el.classList.remove('error'), 1200);
    return;
  }

  if (!selectedLoadSize) {
    document.querySelector('.load-option').style.outline = '2px solid #FF6D00';
    setTimeout(() => document.querySelector('.load-option').style.outline = '', 1200);
    alert('Please select a load size.');
    return;
  }

  const val      = parseInt(document.getElementById('price-input').value, 10);
  const wrapper  = document.getElementById('price-wrapper');
  const priceErr = document.getElementById('price-error');
  const minPrice = suggestedPrice ? Math.round(suggestedPrice * 0.3) : null;
  if (!val) {
    wrapper.classList.add('error');
    document.getElementById('price-input').focus();
    setTimeout(() => wrapper.classList.remove('error'), 1200);
    return;
  }
  if (minPrice !== null && val < minPrice) {
    wrapper.classList.add('error');
    document.getElementById('price-input').focus();
    priceErr.textContent = `Offer too low — minimum offer for this area is R${minPrice.toLocaleString()}`;
    priceErr.style.display = '';
    return;
  }

  const user = JSON.parse(localStorage.getItem('user'));
  if (!user?.id) { alert('Please log in again.'); window.location.href = 'login.html'; return; }

  const btn = document.getElementById('btn-post');
  btn.disabled = true; btn.textContent = 'Posting…';

  try {
    const jobRow = {
      trader_id:   user.id,
      area,
      address,
      load_size:   selectedLoadSize,
      offer_price: val,
      status:      'posted',
      lat:         latRaw  ? parseFloat(latRaw)  : null,
      lng:         lngRaw  ? parseFloat(lngRaw)  : null
    };

    console.log('Posting job:', JSON.stringify(jobRow));
    const { data, error } = await supabase.from('jobs').insert(jobRow).select().single();

    if (error) {
      console.error('Post job error:', JSON.stringify(error));
      btn.disabled = false; btn.textContent = 'POST MY JOB';
      alert('Failed to post job: ' + error.message + (error.details ? ' | ' + error.details : ''));
      return;
    }

    console.log('Job posted:', data);
    btn.disabled = false; btn.textContent = 'POST MY JOB';
    // On a page that embeds this form (trader-home), let it react in place;
    // otherwise fall back to navigating to the home screen (job-post.html).
    if (typeof window.onJobPosted === 'function') {
      resetForm();
      window.onJobPosted(data);
    } else {
      window.location.href = 'trader-home.html';
    }
  } catch (err) {
    console.error('Post job error:', err);
    btn.disabled = false; btn.textContent = 'POST MY JOB';
    alert('Failed to post job. Please try again.');
  }
}

/* ── Reset the form to a clean state (used after an in-place post) ── */
function resetForm() {
  const byId = id => document.getElementById(id);
  if (byId('address-input')) byId('address-input').value = '';
  if (byId('area-input'))    byId('area-input').value = '';
  if (byId('lat-input'))     byId('lat-input').value = '';
  if (byId('lng-input'))     byId('lng-input').value = '';
  if (byId('price-input'))   { byId('price-input').value = ''; byId('price-input').placeholder = '0'; }
  if (byId('price-suggestion')) byId('price-suggestion').style.display = 'none';
  document.querySelectorAll('.load-option').forEach(b => b.classList.remove('selected'));
  selectedLoadSize = null;
  suggestedPrice = null;
}

