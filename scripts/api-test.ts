const base = 'http://localhost:3000';

async function run() {
  console.log('GET /api/admin/wedding?id=1');
  let res = await fetch(`${base}/api/admin/wedding?id=1`);
  console.log('status', res.status);
  console.log(await res.text());

  console.log('PUT /api/admin/wedding');
  res = await fetch(`${base}/api/admin/wedding`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      id: 1,
      brideName: 'Rose T.',
      brideBio: 'Updated bio',
      groomName: 'Jack W.',
      groomBio: 'Updated bio',
      weddingDate: '2027-12-28',
      location: 'Boracay',
      heroImage: '/images/cover_bg_1.jpg',
      groomImage: '/images/groom.jpg',
      brideImage: '/images/bride.jpg',
      gallery: ['/images/gallery-1.jpg','/images/gallery-2.jpg','/images/gallery-3.jpg','/images/gallery-4.jpg','/images/gallery-5.jpg','/images/gallery-6.jpg'],
      loveStory: [{ title: 'First Meet', eventDate: '2018-06-11', description: 'x', image: '/images/gallery-1.jpg', order: 1 }],
      weddingEvents: [{ type: 'CEREMONY', title: 'Lễ', dateTime: '2027-12-28T10:00', lunarDate: '', locationName: 'Riverside', locationUrl: '' }],
      bankQrInfo: { groomBankName: 'ACB', groomAccountNumber: '999', groomOwnerName: 'Jack', groomQrImage: '/uploads/jack.png', brideBankName: 'VCB', brideAccountNumber: '888', brideOwnerName: 'Rose', brideQrImage: '/uploads/rose.png' },
    }),
  });
  console.log('status', res.status);
  console.log(await res.text());

  console.log('GET /api/messages');
  res = await fetch(`${base}/api/messages`);
  console.log('status', res.status);
  console.log(await res.text());

  console.log('POST /api/messages');
  res = await fetch(`${base}/api/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Tester', message: 'Hello from auto test' }),
  });
  console.log('status', res.status);
  console.log(await res.text());

  console.log('GET /api/messages after');
  res = await fetch(`${base}/api/messages`);
  console.log('status', res.status);
  console.log(await res.text());
}

run().catch((err) => { console.error(err); process.exit(1); });
