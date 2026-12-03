# bhuvanbharath.github.io

## Raindrop links page

The `links.html` page is populated at GitHub Actions build time. Raindrop credentials are not included in the website's browser code.

1. In Raindrop.io, open **Settings → Integrations → Create new app**.
2. Create a test token for the app.
3. In the GitHub repository, open **Settings → Secrets and variables → Actions**.
4. Add a repository secret named `RAINDROP_TEST_TOKEN` containing the test token.
5. Optionally add a repository variable named `RAINDROP_COLLECTION_ID` containing a collection ID. Leave it unset to sync collection `0`, which means all Raindrops available to the token.
6. Run the **Sync Raindrop links** workflow manually from the Actions tab.

The workflow runs daily at 03:17 UTC and commits `js/raindrop-links.json` when the data changes.

To test locally:

```powershell
$env:RAINDROP_TEST_TOKEN = "your-token"
$env:RAINDROP_COLLECTION_ID = "0"
python generate_raindrop_links.py
```

