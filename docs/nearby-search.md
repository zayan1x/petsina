# Nearby establishments

The PetSINA mobile directory requests foreground location access only when the user opens the establishment search. If permission is denied, the existing name search remains available. Google Maps results link to their Maps listings; only registered PetSINA businesses can accept in-app bookings.

To activate nearby results, enable **Places API (New)** and billing in a Google Cloud project, create a server-side API key restricted to that API, and set the Cloudflare Worker secret `GOOGLE_MAPS_API_KEY`. Apply the D1 migrations before deploying. Never put this key in `EXPO_PUBLIC_*` variables or the mobile binary.

Nearby Search (New) with the selected Pro fields currently includes 5,000 free requests per month. The Worker allows at most 4,500 requests per UTC month and 12 per client IP per minute, leaving room below this feature's free cap. This does not account for other requests or projects using the same Google billing account; configure Google Cloud quotas and billing alerts as well. The Worker does not cache Places content.
