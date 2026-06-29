import fs from 'fs';

async function fetchOgImage(url: string) {
  try {
    const res = await fetch(url, { redirect: 'follow' });
    const html = await res.text();
    const match = html.match(/<meta\s+property=["']og:image["']\s+content=["'](.*?)["']/i) || 
                  html.match(/<meta\s+name=["']og:image["']\s+content=["'](.*?)["']/i);
    return match ? match[1] : null;
  } catch (e) {
    return null;
  }
}

async function main() {
  const urls = [
    "https://news.google.com/rss/articles/CBMiWkFVX3lxTE1fYzVXeVptRkVMdUJGVjZRRGpCSVM1aFJVSHV6Und6SjNGQ2dkd2liNVctVHEwOWhydFVySVRRVnp6REdVeW1oeVpfRXZoeXI3bEFMa3pQTEVvdw?oc=5",
    "https://news.google.com/rss/articles/CBMiT0FVX3lxTE9VcGtmcC1IcnNkNEVSQnV0U1dPamtZRHNSVjBFTnFHV3FPTk5nWXVrTzBxZ1hWQ0FpLTBtblFlTGlQbzZLVTB5aHRpQWNTNEE?oc=5",
    "https://news.google.com/rss/articles/CBMiYEFVX3lxTE0tenptVEVWZml3eEM4blJPaUlwLVNLWXAwbzFpWDVqTGlHdlRaY1J1d2MxbDVvNWdDeGh4T2FBaG5POW1IeTJFU2JhRnBkeVBZTndFVFJTS3ZGVEVLSWpRVtIBeEFVX3lxTFBleUlKd0JKVElTdUVkblBBeEpVUnBDOWZLRWtpM092Z3VKNmVPbWlXTTlBOVV4WmtUcEx1dW1uUGRyRGlnaXhReEJldXhKcXh0Zl9nZUk0RFNsZ3NReENLZXYtZ2pkNS1ReHZPazJNa2hhZzNWb01MVw?oc=5"
  ];

  for (const url of urls) {
    const img = await fetchOgImage(url);
    console.log("IMG:", img);
  }
}

main();
