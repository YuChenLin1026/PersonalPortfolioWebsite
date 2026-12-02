const https = require('https');
https.get('https://lurl.cc/OnviX', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    // try to find mp4 link in the page
    const matches = data.match(/https?:\/\/[^\s"'<>]+\.mp4/gi);
    console.log(matches ? matches : 'No mp4 found');
    
    // or print first 1000 chars of body
    // console.log(data.slice(0, 1000));
  });
}).on('error', err => console.log('Error: ', err.message));
