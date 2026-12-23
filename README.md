# Website Builder by Karabo

Live site: https://websitebuilderbykarabo.co.za

- `site/` is the finished website that Cloudflare Pages publishes. It has no build step, and its output folder is `site`.
- `source/` holds the files the site is built from. Run `python3 source/tools/build.py` from inside `source/`, then copy `source/dist/` into `site/`.
