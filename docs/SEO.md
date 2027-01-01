# Search and social previews

The [site builder](../site/build.mjs) writes titles, descriptions, canonical URLs and sharing metadata into HTML at build time. A crawler can read the public pages without opening a workspace. Metadata comes from public page definitions. Imported project data is never used to generate it.

## Set the permanent address

The default is `https://stackiid.github.io/repograph/`. To build for another permanent host, supply an HTTPS origin with an optional directory. Use the same value for the build and page checks.

```sh
export REPOGRAPH_PUBLIC_URL=https://example.org/tools/repograph/
npm run build
npm run check:pages
```

The [address validator](../site/settings.mjs) adds a trailing slash and rejects unsupported input such as credentials, query parameters and fragments. Replace the example address before a public build. Keep preview domains out of production canonical links. Site navigation uses relative paths so an extracted package can still open locally.

## Discovery policy

| Pages | Search behavior |
| --- | --- |
| Home, Guide, Coverage, How it works, Story and About | Indexable pages in `sitemap.xml` with page-specific titles and descriptions |
| Contact, Privacy, Terms and Permissions | Available through site navigation and excluded from indexing |
| Import and missing-page response | Excluded from indexing and omitted from the sitemap |

The generated `robots.txt` points to the absolute sitemap. On a shared domain, a file inside a project directory alone cannot control the host root. Coordinate the root robots file with the host owner or submit the sitemap directly after authorization. Indexing instructions cannot protect private material.

## Metadata and artwork

The [discovery module](../site/shared/discovery.mjs) provides Open Graph website fields, canonical sharing URLs, a secure image URL, MIME type, width, height and alternative text. The large-image X card uses the same public title, description and artwork.

The 1,200 by 630 pixel PNG shows two consumers of a cart hook and its link to the calculation module. It uses bundled fonts and the RepoGraph mark. Rebuild the asset with `python -B tests/browser/social_card.py` from a [prepared environment](TESTING.md), then rebuild Standard. Review the crop at thumbnail scale and verify the image description still matches.

The JSON-LD graph relates the website, page and author. Home describes a WebApplication. Coverage is a CollectionPage and About is a ProfilePage. Interior pages carry breadcrumbs. Keep these descriptions consistent with visible content.

## Verify the result

Read the generated source of Home and a nested page. Check the canonical address against the matching sitemap entry, the Open Graph URL and the structured page URL. Confirm that `assets/social.png` exists at the declared public path and that no preview domain leaked into the build.

After an authorized deployment, check the final HTTP status, MIME type, redirects, crawler access and actual card rendering. Local checks establish the content of the files. They cannot guarantee indexing, ranking or the refresh schedule of a social cache.
