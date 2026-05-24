# youtube-lives-tab

YouTube abone olduğun kanalların canlı yayınlarını YouTube sayfasında ekstra bir bölüm olarak gösteren bir Chrome uzantısı.

## Özellikler

- YouTube API anahtarı gerektirmez.
- YouTube sayfasında özel bir bölüm ekler.
- Sadece abone olduğun kanalların canlı yayınlarını listeler.
- YouTube ana sayfasındaki abone listesinde "daha fazla göster" düğmesine basmayı gerektirmez.

## Kurulum

1. Bu depoyu klonla veya indirdiğin klasöre git.
2. Chrome / Edge / Chromium tarayıcısında `chrome://extensions/` sayfasını aç.
3. Sağ üstteki `Geliştirici modu`nu etkinleştir.
4. `Paketlenmemiş uzantı yükle` seçeneğiyle bu klasörü seç.
5. YouTube'a git ve uzantının sayfaya eklediği "Abone olduğum kanalların canlı yayınları" bölümünü gör.

## Nasıl çalışır

Uzantı, YouTube sayfasında çalışırken arka planda `https://www.youtube.com/feed/subscriptions` sayfasını alır ve abone olduğun kanalların canlı yayınlarını tespit eder. Bu sayede herhangi bir API anahtarı kullanmadan doğrudan YouTube'un kendi içeriğinden veri elde eder.
