# Product catalogue workflow

The admin product form now saves through the Flask API instead of changing browser-only React state.

## Product behaviour

- Product name, category and price are required.
- Product photo is optional. If no photo is selected, the product is saved without a `product_images` row and the public site shows its Sundaram Bakery placeholder.
- If a photo is selected, the admin page uploads it to Cloudflare R2 through the authenticated Flask API, then saves the returned public URL with the product.
- New products are assigned to all active branches. If the database has no active branches, the API seeds the four known Aranthangi branches from the existing project branch information.
- Admin can edit product details, replace/remove its image, change availability, and delete it.
- Public menu loads from `/api/menu` for the first active branch. Refreshing the public website requests the saved database catalogue again.

## Render backend environment variables for image uploads

Set these on the Render Flask service only. Do not put them in React/Vite variables or commit them to GitHub.

- `R2_ACCOUNT_ID`
- `R2_ACCESS_KEY_ID`
- `R2_SECRET_ACCESS_KEY`
- `R2_BUCKET_NAME` (for example `sundaram-bakery-images`)
- `R2_PUBLIC_BASE_URL` (the public custom domain or public R2 base URL for the bucket, without a trailing slash)

The bucket must be configured for public image delivery using a Cloudflare R2 custom domain or an enabled public development URL. The API token should have Object Read & Write permission restricted to this bucket.

If these variables are not configured, image upload returns a clear error, but saving a product without an image continues to work.

## Deployment

`boto3` was added to `backend/requirements.txt`. Render must install the updated requirements during deployment. No database migration is required for optional images: the existing `product_images` table is used only when a photo is provided.

## Verification still required after deployment

1. Deploy the updated source to Render.
2. Add the R2 environment variables if image uploads are needed.
3. Log in as an owner account.
4. Save a product without a photo; verify it in Aiven and on the public menu after refresh.
5. Upload a JPG/PNG/WebP photo; verify the object in R2 and the image on the public menu.
6. Edit, change availability, and delete a test product.
