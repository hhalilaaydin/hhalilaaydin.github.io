# hhalilaaydin.github.io

Halil Aydın'ın kişisel sitesi ve blogu. Düz HTML/CSS/JS; kurulum veya build gerektirmez.

## Yeni yazı ekleme
1. `posts/` içine `yazi-adi.md` oluştur (Markdown).
2. `posts/posts.json` dosyasına şu şekilde bir kayıt ekle: `slug` (dosya adı, .md olmadan), `title`, `date` (YYYY-AA-GG), `summary`.
3. Yayınla:
   ```
   git add .
   git commit -m "Yeni yazı"
   git push
   ```

## Yerelde önizleme
`python -m http.server 8000` çalıştır, `http://localhost:8000` aç (dosyayı çift tıklamak fetch nedeniyle çalışmaz).
