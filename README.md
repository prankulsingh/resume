# prankulsingh.in

Personal site for Prankul Singh. The source is on `master`. GitHub Pages
serves the root of `gh-pages` with the custom domain in `public/CNAME`.

## Preview

Run `python3 -m http.server 8000 --bind 127.0.0.1 --directory public` and open
[localhost:8000](http://localhost:8000). The site needs no dependencies or build.

## Add content

- Edit `public/index.html` for the homepage or `public/resume/index.html` for
  the printable résumé.
- Copy an existing article to `public/writing/<slug>/index.html`. Set its
  title, description, and canonical URL, then link it from the writing index.
- Add each app’s policy at `public/privacy/<app-slug>/index.html`. Use the
  deployed URL in the store listing and link the policy from the privacy
  index. Keep the URL stable when updating the policy.

Styles and local assets live in `public/assets/`.

## Publish

Commit and push the site source to `master`. From a checkout with a clean
tree and that commit checked out, publish its `public/` tree on top of the
current Pages branch:

```sh
git fetch origin
pages_commit=$(git commit-tree HEAD:public -p origin/gh-pages -m "chore(pages): Publish site update")
git push origin "${pages_commit}:refs/heads/gh-pages"
```

The push is fast-forward only. After GitHub Pages finishes building, check
the custom domain and direct URLs for any pages you changed.
