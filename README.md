# bhuvanbharath.github.io

## Raindrop links page

The `links.html` page is populated at GitHub Actions build time. Raindrop credentials are not included in the website's browser code.

1. In Raindrop.io, open **Settings → Integrations → Create new app**.
2. Create a test token for the app.
3. In the GitHub repository, open **Settings → Secrets and variables → Actions**.
4. Add a repository secret named `RAINDROP_TEST_TOKEN` containing the test token.
5. Add the collection ID under repository secrets as `RAINDROP_COLLECTION_ID`. Use Raindrop's all-bookmarks ID `-1` to sync every collection, or use a specific numeric collection ID. Use `0` only for Raindrop's unsorted collection.
6. Run the **Sync Raindrop links** workflow manually from the Actions tab.

The workflow runs daily at 03:17 UTC and commits `js/raindrop-links.json` when the data changes.

To test locally:

```powershell
$env:RAINDROP_TEST_TOKEN = "your-token"
$env:RAINDROP_COLLECTION_ID = "0"
python generate_raindrop_links.py
```

